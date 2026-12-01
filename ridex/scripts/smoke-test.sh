#!/usr/bin/env bash
# End-to-end API checks. Start PostgreSQL + the Spring Boot backend first.   Usage: ./scripts/smoke-test.sh [http://localhost:8080]
B="${1:-http://localhost:8080}/api"; PASS=0; FAIL=0
json() { curl -s -o /tmp/rx_body -w "%{http_code}" -H 'Content-Type: application/json' "${@}"; }
check() { if [ "$2" = "$3" ]; then echo "  PASS  $1"; PASS=$((PASS+1)); else echo "  FAIL  $1 (expected $3, got $2)"; FAIL=$((FAIL+1)); fi; }
tok() { sed -n 's/.*"token":"\([^"]*\)".*/\1/p' /tmp/rx_body; }
rid() { sed -n 's/.*"id":\([0-9]*\).*/\1/p' /tmp/rx_body | head -n 1; }

echo "Login per role"
check "admin login"  "$(json -X POST $B/auth/login -d '{"email":"admin@ridex.com","password":"Admin@12345","role":"ADMIN"}')" 200; ADMIN=$(tok)
check "staff login"  "$(json -X POST $B/auth/login -d '{"email":"staff@ridex.com","password":"Staff@12345","role":"STAFF"}')" 200; STAFF=$(tok)
check "user login"   "$(json -X POST $B/auth/login -d '{"email":"user@ridex.com","password":"User@12345","role":"USER"}')" 200; USER=$(tok)

echo "Invalid credentials / role mismatch"
check "wrong password"            "$(json -X POST $B/auth/login -d '{"email":"admin@ridex.com","password":"nope","role":"ADMIN"}')" 401
check "unknown email"             "$(json -X POST $B/auth/login -d '{"email":"ghost@ridex.com","password":"Admin@12345","role":"ADMIN"}')" 401
check "user picks ADMIN role"     "$(json -X POST $B/auth/login -d '{"email":"user@ridex.com","password":"User@12345","role":"ADMIN"}')" 403
check "staff picks USER role"     "$(json -X POST $B/auth/login -d '{"email":"staff@ridex.com","password":"Staff@12345","role":"USER"}')" 403
check "validation (bad email)"    "$(json -X POST $B/auth/login -d '{"email":"x","password":"a","role":"USER"}')" 400

echo "Protected endpoints"
H() { curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $2" "$B$1"; }
check "no token -> admin stats"   "$(H /admin/stats '')" 401
check "garbage token"             "$(H /admin/stats 'abc.def.ghi')" 401
check "admin -> admin stats"      "$(H /admin/stats "$ADMIN")" 200
check "staff -> admin stats"      "$(H /admin/stats "$STAFF")" 403
check "user  -> admin stats"      "$(H /admin/stats "$USER")" 403
check "staff -> staff overview"   "$(H /staff/overview "$STAFF")" 200
check "user  -> staff overview"   "$(H /staff/overview "$USER")" 403
check "user  -> all bookings"     "$(H /bookings "$USER")" 403
check "user  -> vehicles"         "$(H /vehicles "$USER")" 200
check "user  -> staff requests"   "$(H /admin/staff-requests "$USER")" 403
check "staff -> staff requests"   "$(H /admin/staff-requests "$STAFF")" 403
check "admin -> staff requests"   "$(H /admin/staff-requests "$ADMIN")" 200

echo "User registration always creates an ACTIVE USER"
E="rider$RANDOM@example.com"
check "register (role field ignored)" "$(json -X POST $B/auth/register -d "{\"fullName\":\"Test Rider\",\"email\":\"$E\",\"phone\":\"+919812345678\",\"password\":\"Rider@1234\",\"confirmPassword\":\"Rider@1234\",\"role\":\"ADMIN\"}")" 201
grep -q '"role":"USER"' /tmp/rx_body && check "registered role is USER" ok ok || check "registered role is USER" bad ok
check "duplicate email" "$(json -X POST $B/auth/register -d "{\"fullName\":\"Test Rider\",\"email\":\"$E\",\"phone\":\"+919812345678\",\"password\":\"Rider@1234\",\"confirmPassword\":\"Rider@1234\"}")" 409
check "new user cannot sign in as ADMIN" "$(json -X POST $B/auth/login -d "{\"email\":\"$E\",\"password\":\"Rider@1234\",\"role\":\"ADMIN\"}")" 403

echo "Staff registration and Admin approval workflow"
S1="staffok$RANDOM@example.com"; E1="RX-OK-$RANDOM"
S2="staffno$RANDOM@example.com"; E2="RX-NO-$RANDOM"
check "staff register 1" "$(json -X POST $B/auth/register/staff -d "{\"fullName\":\"Pending Staff\",\"email\":\"$S1\",\"phone\":\"+919812340001\",\"password\":\"Staff@1234\",\"confirmPassword\":\"Staff@1234\",\"employeeId\":\"$E1\",\"department\":\"Operations\",\"address\":\"12 Main Rd\"}")" 201
check "staff login before approval blocked" "$(json -X POST $B/auth/login -d "{\"email\":\"$S1\",\"password\":\"Staff@1234\",\"role\":\"STAFF\"}")" 403
check "staff register 2" "$(json -X POST $B/auth/register/staff -d "{\"fullName\":\"Rejected Staff\",\"email\":\"$S2\",\"phone\":\"+919812340002\",\"password\":\"Staff@1234\",\"confirmPassword\":\"Staff@1234\",\"employeeId\":\"$E2\",\"department\":\"Maintenance\",\"address\":\"34 Cross Rd\"}")" 201
REQ_LIST=$(curl -s -H "Authorization: Bearer $ADMIN" "$B/admin/staff-requests?status=PENDING_APPROVAL")
ID1=$(printf '%s' "$REQ_LIST" | tr '{' '\n' | grep "$S1" | sed -n 's/.*"id":\([0-9]*\).*/\1/p' | head -n 1)
ID2=$(printf '%s' "$REQ_LIST" | tr '{' '\n' | grep "$S2" | sed -n 's/.*"id":\([0-9]*\).*/\1/p' | head -n 1)
check "admin approves staff 1" "$(json -X POST -H "Authorization: Bearer $ADMIN" "$B/admin/staff-requests/$ID1/approve")" 200
check "approved staff login succeeds" "$(json -X POST $B/auth/login -d "{\"email\":\"$S1\",\"password\":\"Staff@1234\",\"role\":\"STAFF\"}")" 200
check "admin rejects staff 2" "$(json -X POST -H "Authorization: Bearer $ADMIN" "$B/admin/staff-requests/$ID2/reject" -d '{"reason":"Invalid badge"}')" 200
check "rejected staff login blocked" "$(json -X POST $B/auth/login -d "{\"email\":\"$S2\",\"password\":\"Staff@1234\",\"role\":\"STAFF\"}")" 403

echo "Forgot password never reveals whether an email exists"
check "known email"   "$(json -X POST $B/auth/forgot-password -d '{"email":"user@ridex.com"}')" 200
check "unknown email" "$(json -X POST $B/auth/forgot-password -d '{"email":"nobody@ridex.com"}')" 200
check "bad reset token" "$(json -X POST $B/auth/reset-password -d '{"token":"bogus","newPassword":"Newpass@123"}')" 400
check "verify bad reset token" "$(curl -s -o /dev/null -w "%{http_code}" "$B/auth/reset-password/verify?token=bogus")" 400

echo; echo "Passed: $PASS  Failed: $FAIL"; [ $FAIL -eq 0 ]

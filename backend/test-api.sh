#!/bin/bash

# Backend Testing Script
# Tests all major functionality of the InnerSource Portal Backend

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BASE_URL="http://localhost:5002"
API_URL="${BASE_URL}/api/v1"

# Test counters
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to print test results
print_test() {
    local test_name=$1
    local status=$2
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if [ "$status" = "PASS" ]; then
        PASSED_TESTS=$((PASSED_TESTS + 1))
        echo -e "${GREEN}✓${NC} $test_name"
    else
        FAILED_TESTS=$((FAILED_TESTS + 1))
        echo -e "${RED}✗${NC} $test_name"
    fi
}

# Function to make API calls
api_call() {
    local method=$1
    local endpoint=$2
    local data=$3
    local token=$4
    
    if [ -n "$token" ]; then
        if [ -n "$data" ]; then
            curl -s -X "$method" "${API_URL}${endpoint}" \
                -H "Content-Type: application/json" \
                -H "Authorization: Bearer $token" \
                -d "$data"
        else
            curl -s -X "$method" "${API_URL}${endpoint}" \
                -H "Authorization: Bearer $token"
        fi
    else
        if [ -n "$data" ]; then
            curl -s -X "$method" "${API_URL}${endpoint}" \
                -H "Content-Type: application/json" \
                -d "$data"
        else
            curl -s -X "$method" "${API_URL}${endpoint}"
        fi
    fi
}

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}   InnerSource Backend Test Suite${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Test 1: Health Check
echo -e "${YELLOW}[1/10] Testing Health Endpoint...${NC}"
HEALTH_RESPONSE=$(curl -s "${BASE_URL}/health")
if echo "$HEALTH_RESPONSE" | grep -q "success"; then
    print_test "Health endpoint" "PASS"
else
    print_test "Health endpoint" "FAIL"
fi
echo ""

# Test 2: User Registration
echo -e "${YELLOW}[2/10] Testing User Registration...${NC}"
TIMESTAMP=$(date +%s)
REGISTER_RESPONSE=$(api_call "POST" "/users/register" '{
    "name": "Test User",
    "email": "test'$TIMESTAMP'@example.com",
    "gitUsername": "testuser'$TIMESTAMP'"
}')

if echo "$REGISTER_RESPONSE" | grep -q "userId"; then
    print_test "User registration" "PASS"
    TEST_EMAIL="test${TIMESTAMP}@example.com"
else
    print_test "User registration" "FAIL"
    echo "Response: $REGISTER_RESPONSE"
fi
echo ""

# Test 3: User Login
echo -e "${YELLOW}[3/10] Testing User Login...${NC}"
LOGIN_RESPONSE=$(api_call "POST" "/users/login" '{
    "email": "'$TEST_EMAIL'"
}')

if echo "$LOGIN_RESPONSE" | grep -q "accessToken"; then
    print_test "User login" "PASS"
    USER_TOKEN=$(echo "$LOGIN_RESPONSE" | grep -o '"accessToken":"[^"]*"' | cut -d'"' -f4)
    echo "  Token obtained: ${USER_TOKEN:0:20}..."
else
    print_test "User login" "FAIL"
    echo "Response: $LOGIN_RESPONSE"
fi
echo ""

# Test 4: Get User Profile
echo -e "${YELLOW}[4/10] Testing Get User Profile...${NC}"
PROFILE_RESPONSE=$(api_call "GET" "/users/profile" "" "$USER_TOKEN")

if echo "$PROFILE_RESPONSE" | grep -q "email"; then
    print_test "Get user profile" "PASS"
else
    print_test "Get user profile" "FAIL"
fi
echo ""

# Test 5: List Projects
echo -e "${YELLOW}[5/10] Testing List Projects...${NC}"
PROJECTS_RESPONSE=$(api_call "GET" "/projects")

if echo "$PROJECTS_RESPONSE" | grep -q "success"; then
    print_test "List projects" "PASS"
    PROJECT_COUNT=$(echo "$PROJECTS_RESPONSE" | grep -o '"data":\[' | wc -l)
    echo "  Projects found: $PROJECT_COUNT"
else
    print_test "List projects" "FAIL"
fi
echo ""

# Test 6: Search Projects
echo -e "${YELLOW}[6/10] Testing Project Search...${NC}"
SEARCH_RESPONSE=$(api_call "GET" "/projects/search?q=test")

if echo "$SEARCH_RESPONSE" | grep -q "success"; then
    print_test "Project search" "PASS"
else
    print_test "Project search" "FAIL"
fi
echo ""

# Test 7: Get Trending Projects
echo -e "${YELLOW}[7/10] Testing Trending Projects...${NC}"
TRENDING_RESPONSE=$(api_call "GET" "/projects/trending")

if echo "$TRENDING_RESPONSE" | grep -q "success"; then
    print_test "Trending projects" "PASS"
else
    print_test "Trending projects" "FAIL"
fi
echo ""

# Test 8: Validation Error Handling
echo -e "${YELLOW}[8/10] Testing Validation Errors...${NC}"
INVALID_RESPONSE=$(api_call "POST" "/users/register" '{
    "name": "",
    "email": "invalid-email"
}')

if echo "$INVALID_RESPONSE" | grep -q "Validation failed"; then
    print_test "Validation error handling" "PASS"
else
    print_test "Validation error handling" "FAIL"
fi
echo ""

# Test 9: Unauthorized Access
echo -e "${YELLOW}[9/10] Testing Unauthorized Access...${NC}"
UNAUTH_RESPONSE=$(curl -s "${API_URL}/users/profile")

if echo "$UNAUTH_RESPONSE" | grep -q "401\|Authentication required"; then
    print_test "Unauthorized access prevention" "PASS"
else
    print_test "Unauthorized access prevention" "FAIL"
fi
echo ""

# Test 10: Invalid Token
echo -e "${YELLOW}[10/10] Testing Invalid Token Rejection...${NC}"
INVALID_TOKEN_RESPONSE=$(api_call "GET" "/users/profile" "" "invalid.token.here")

if echo "$INVALID_TOKEN_RESPONSE" | grep -q "Invalid\|expired\|401"; then
    print_test "Invalid token rejection" "PASS"
else
    print_test "Invalid token rejection" "FAIL"
fi
echo ""

# Summary
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}         Test Summary${NC}"
echo -e "${BLUE}========================================${NC}"
echo -e "Total Tests:  ${TOTAL_TESTS}"
echo -e "${GREEN}Passed:       ${PASSED_TESTS}${NC}"
echo -e "${RED}Failed:       ${FAILED_TESTS}${NC}"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}✗ Some tests failed. Please review the output above.${NC}"
    exit 1
fi

#!/bin/bash
# Frontend Test Execution Script
# Healthcare Management System

echo "=================================="
echo "Frontend Testing Suite"
echo "=================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Run all tests
echo -e "${YELLOW}Running all tests...${NC}"
npm test -- --run

# Check exit code
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ All tests passed!${NC}"
else
    echo -e "${RED}✗ Some tests failed${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}Generating coverage report...${NC}"
npm test -- --run --coverage

echo ""
echo -e "${GREEN}Test execution complete!${NC}"
echo "Coverage report available in: coverage/index.html"

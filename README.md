# Afyanalytics Integration Test

## Setup
npm install
node index.js

## Flow
1. Initiates handshake
2. Receives handshake token
3. Completes handshake
4. Stores access token by writing a json file using fs class

## Expiry Handling
- Tokens checked before use
- Expired tokens trigger re-initiation

## Errors handled
- Network failure
- Expired token
- Invalid credentials
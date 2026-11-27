# Changelog — Education Board Result Source Replacement

## Summary

Replaced the old Mymensingh Education Board result endpoint
`https://www.mymensingheducationboard.gov.bd/resultmbh26`
with the new endpoint
`https://www.mymensingheducationboard.gov.bd/resultmbs24/`.

## Files Modified

### 1. `server.ts` (line 12)
- `BOARD_BASE_PATH` changed from `/resultmbh26/` to `/resultmbs24/`
- This affects `BOARD_RESULT_URL` (result submission endpoint) and the health check probe URL

### 2. `src/components/MarksheetFrame.tsx` (line 15)
- `BOARD_BASE` changed from `https://www.mymensingheducationboard.gov.bd/resultmbh26/` to `https://www.mymensingheducationboard.gov.bd/resultmbs24/`
- This is used as the `<base href>` for the marksheet iframe

## What Was NOT Changed

All existing functionality is preserved exactly as-is:

- Registration number input (6-digit roll, optional 10-digit registration)
- Starting and ending registration range
- Sequential scanning system (recovery/find)
- Automatic pause and resume mechanism
- 120-second waiting mechanism
- Progress preservation (registration-recovery.json)
- Existing result storage (localStorage)
- Result display UI (MarksheetFrame iframe)
- Registration validation
- Existing rate limiting (30-second per-IP restriction)
- 500-registration range limit
- Admin-key-free configuration
- PWA functionality
- CSS, layout, colors, design
- All unrelated API and backend logic

## Compatibility Assessment

The new endpoint was independently tested before integration:

1. **URL reachable**: `GET /resultmbs24/` returns HTTP 200 with challenge page
2. **Same request method and parameters**: POST to `result.php` with `roll` and `regno` form fields works identically
3. **Same challenge system**: `var challenge = {seed, salt, token}` structure is identical; proof `browser-proof:${seed}:${salt}`, answer `hash:${sha256()}`, verify at `/_challenge-verify` — no code changes needed
4. **Valid response parsed**: HTML response contains `div#resutl_sheet` with `table.table_result` and `table.table_info`, compatible with existing `extractSummary()` parser
5. **Invalid registration handled**: "not valid roll" response matches existing `/not valid roll/i` regex → `isNotFound: true`
6. **No-result vs server failure distinguished**: Empty response → `EMPTY_RESPONSE`; challenge HTML → `CHALLENGE_REQUIRED`; HTTP errors → `BOARD_HTTP_ERROR`; timeouts → `BOARD_TIMEOUT`; connection failures → `BOARD_UNREACHABLE`
7. **Sequential registration scanning**: `queryBoardResult()` unchanged; recovery/find flow works identically
8. **Automatic pause/resume**: Unchanged — challenge retry logic (max 2 attempts) preserved
9. **Existing stored results**: `SavedResultRecord` data structure unchanged; localStorage format compatible

## Testing Report

### Pre-Integration Endpoint Inspection

| Test | Result |
|------|--------|
| GET `https://www.mymensingheducationboard.gov.bd/resultmbs24/` | HTTP 200, challenge page returned |
| Challenge structure (`var challenge = {seed, salt, token}`) | Identical to old endpoint |
| Proof calculation `browser-proof:${seed}:${salt}` → SHA-256 | Same algorithm |
| Verify endpoint `POST /_challenge-verify` | Same endpoint, same `{token, answer}` body |
| POST to `result.php` with `roll` + `regno` | HTTP 302 → challenge flow (same as old) |
| POST after challenge verification | HTTP 200, result HTML returned |
| Invalid roll response | "not valid roll of 2024 SSC" → matches existing `/not valid roll/i` |
| HTML structure | `div#resutl_sheet` with `table.table_result`/`table.table_info` → compatible with `extractSummary()` |

### Build Verification

- `npm run build`: Client bundle built successfully (dist/ generated)
- Built output confirms `resultmbs24` URL embedded in client JS
- TypeScript lint: Pre-existing `@types/node` global type errors (unrelated to changes)

### Errors Not Introduced

No new dependencies added. No existing features removed. No unrelated code modified.

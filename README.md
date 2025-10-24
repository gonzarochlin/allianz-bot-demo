# Insurance Bot - Deterministic CLI Slot-Filling Agent

A friendly, deterministic CLI bot built with TypeScript that collects insurance case information through a finite state machine (FSM). No AI/LLM calls—pure logic-driven validation and interaction.

## Features

- **Deterministic FSM**: Predictable state transitions with strict validation
- **Field Validation**: Regex-based validators for all inputs
- **Change Commands**: Correct fields that have already been asked at any time with `change <field>`
- **Confirmation Flow**: Review and confirm before saving
- **Optional Emojis**: Configurable emoji support (disabled by default in tests)
- **JSON Output**: Timestamped JSON files in `./out/` directory
- **TypeScript**: Fully typed with strict mode enabled

## Collected Fields

1. **first_name**: Letters, accents, apostrophes, dashes (2-30 chars)
2. **last_name**: Same rules as first name
3. **insurance_number**: Format `A|AN` + 8 or 10 digits (e.g., `AN12345678`)
4. **license_plate**: 5-10 alphanumeric characters + dash, case-insensitive
5. **location**: Any non-empty text, 2-180 characters

## Installation

```bash
# Install dependencies
npm install
```

## Usage

### Development Mode (with TypeScript)

```bash
npm run dev
```

### Production Mode

```bash
# Build first
npm run build

# Then run
npm start
```

### Running Tests

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Type checking
npm run typecheck

# Linting
npm run lint

# Format code
npm run format
```
> CI note: tests run with `useEmojis=false` to keep output stable.

## Configuration

Edit `src/config.ts` to customize bot behavior:

```typescript
export const BOT_NAME = 'Allianz Bot'; // Bot's name (appears in all messages)
export const useEmojis = true; // Enable/disable emojis (set to false in tests)
```

## Example Transcript

```
[Allianz Bot] 👋 Hi! I'm Allianz Bot. I can help you with your policy.
     I'll ask a few quick details. If you need to correct something, type `change <field>`.
     Are you ready to start? (yes/no)
YOU: yes

[Allianz Bot] ✍️ What's your first name?
YOU: Ana

[Allianz Bot] ✍️ And your last name?
YOU: García

[Allianz Bot] 🪪 Please enter your insurance number (A or AN + 8 or 10 digits).
     Example: AN12345678 or A1234567890.
YOU: AN12345678

[Allianz Bot] 🚗 What's your car's license plate? (letters/numbers, e.g., 1234ABC or AN-1234)
YOU: 1234ABC

[Allianz Bot] 📍 Where are you right now? (city/street or a Maps link)
YOU: Madrid, Gran Vía 12

[Allianz Bot] Here's what I captured:
    - First Name: Ana
    - Last Name: García
    - Insurance Number: AN12345678
    - License Plate: 1234ABC
    - Current Location: Madrid, Gran Vía 12
    Is everything correct? (yes/no)
    (You can also type `change <field>` to fix something.)
YOU: yes

[Allianz Bot] ✅ Thanks! Your case JSON has been created.
     Saved to: ./out/session_2025-10-23T12-34-56-789Z.json
```

JSON saved:
```json
{
  "first_name": "Ana",
  "last_name": "García",
  "insurance_number": "AN12345678",
  "license_plate": "1234ABC",
  "location": "Madrid, Gran Vía 12"
}
```

## Validation Rules

### Names (first_name, last_name)

- **Allowed**: Letters (A-Z, a-z), accented characters (À-ÿ), apostrophes, spaces, hyphens
- **Length**: 2-30 characters (after trimming)
- **Normalization**: Trim whitespace, collapse multiple spaces to single space
- **Examples**: `Ana`, `O'Neil`, `García`, `Smith-Johnson`, `María José`

### Insurance Number

- **Format**: `^(A|AN)(\d{8}|\d{10})$`
- **Valid**: `A12345678`, `AN12345678`, `A1234567890`, `AN1234567890`
- **Invalid**: `B12345678`, `AN1234X678`, `AN123456` (wrong length)
- **Normalization**: Convert to uppercase

### License Plate

- **Allowed**: Letters (A-Z), numbers (0-9), hyphens (-)
- **Length**: 5-10 characters (after removing spaces). Length is checked after removing spaces; the hyphen does count toward 5–10.
- **Normalization**: Remove spaces, convert to uppercase
- **Examples**: `1234ABC`, `AN-1234`, `ABC12`
- **Invalid**: `AB` (too short), `TOO-LONG-PLATE` (too long)

### Location

- **Requirements**: Non-empty string after trimming
- **Length**: 2-180 characters
- **Format**: Any text (addresses, city names, Maps links, etc.)
- **Examples**: `Madrid`, `Gran Vía 12, Madrid`, `https://maps.google.com/...`


### Acceptance Criteria ✅
- Deterministic FSM: welcome → first_name → last_name → insurance_number → license_plate → location → confirm → done/cancel
- Validators:
  - Insurance: `^(A|AN)(\d{8}|\d{10})$` (uppercase)
  - Plate: `^[A-Z0-9\-]{5,10}$` (uppercase, spaces removed)
  - Names: 2–30 chars, accents/'/-
  - Location: 2–180 chars (trimmed)
- `change <field>` supported (see **Change Commands**).
- Confirmation summary + yes/no.
- On confirm: write `./out/session_<timestamp>.json` **and** echo to stdout.
- On cancel at welcome: exit **0**, no file created.
- Tests run with `useEmojis=false`.


## Change Commands

At any point after welcome, you can type:

- `change first_name`
- `change last_name`
- `change insurance_number`
- `change license_plate`
- `change location`

The bot will:

1. Take you to that field's prompt
2. Let you update the value
3. Return you to where you were before the change

**Note**: You can only change fields that have already been asked. If you try to change a field that hasn't been collected yet, the bot will notify you and continue with the normal flow.

## Architecture

### File Structure

```
allianz-bot-demo/
├── src/
│   ├── index.ts           # CLI entry point
│   ├── fsm.ts             # Finite State Machine controller
│   ├── prompts.ts         # Bot message templates
│   ├── schema.ts          # Zod validators
│   ├── io.ts              # Readline & file I/O
│   ├── utils.ts           # Helpers (emoji, parsing, normalization)
│   ├── types.ts           # TypeScript type definitions
│   └── config.ts          # Bot configuration
├── tests/
│   ├── schema.test.ts     # Validation unit tests
│   └── fsm.test.ts        # FSM integration tests
├── out/                   # JSON output directory (gitignored)
├── package.json
├── tsconfig.json
├── .eslintrc.cjs
├── .prettierrc
└── README.md
```

### FSM States

```
welcome → first_name → last_name → insurance_number → license_plate → location → confirm → done
   ↓                ↓          ↓              ↓                ↓            ↓          ↓
cancelled    invalid_change ←──────────────────────────────────────────────────────────┘
```

- **welcome**: Ask if ready to start (yes/no)
- **first_name**: Collect and validate first name
- **last_name**: Collect and validate last name
- **insurance_number**: Collect and validate insurance number
- **license_plate**: Collect and validate license plate
- **location**: Collect and validate location
- **confirm**: Show summary, ask for confirmation
- **invalid_change**: Handle invalid change commands (e.g., "change xyz")
- **done**: Save JSON and exit
- **cancelled**: Exit without saving

### State Transitions

- **Normal flow**: Each field → next field → confirm → done
- **Change command**: Any state → specified field → (updates field) → returns to previous state
- **Invalid change**: Typing "change xyz" or "change" alone → invalid_change state (prompts for valid field)
- **Cancel**: welcome + "no" → cancelled
- **Validation failure**: Stay in current state, re-prompt

### How Change Commands Work

When you type `change <field>`:

1. Current state is saved to `last_state`
2. Bot transitions to the requested field
3. You provide new value for that field
4. After validation succeeds, bot shows "Perfect! Let's continue where we left off..."
5. Bot returns to `last_state` (where you were before the change)

Example:

```
[At confirm screen]
YOU: change license_plate
[Bot goes to license_plate]
YOU: ABC9999
[Bot returns to confirm screen]
```

If you type an invalid change command (e.g., "change xyz"):

- Bot enters `invalid_change` state
- Shows list of valid fields
- Waits for a correct change command

## Emoji Toggle

Emojis are controlled via `src/config.ts`:

```typescript
export const useEmojis = true; // or false
```

### Emoji Guidelines

- **When enabled**: Short, relevant emojis prefix bot messages (0-1 per message)
- **When disabled**: No emojis appear anywhere
- **Never in**: JSON output, validation logic, test expectations, file names, logs

### Emoji Palette

| Tag    | Emoji | Usage                 |
| ------ | ----- | --------------------- |
| wave   | 👋    | Welcome/goodbye       |
| name   | ✍️    | Name fields           |
| id     | 🪪    | Insurance number      |
| car    | 🚗    | License plate         |
| pin    | 📍    | Location              |
| check  | ✅    | Success/confirmation  |
| retry  | 🔁    | Retry/change          |
| warn   | ⚠️    | Validation errors     |
| bot    | 🤖    | Generic bot indicator |
| sad    | 😞    | Invalid commands      |
| smile  | 😊    | Encouragement         |
| muscle | 💪    | Motivation            |

## Testing Strategy
CI runs with `useEmojis=false` to guarantee stable snapshots/output.

### Test Results

```
✓ tests/fsm.test.ts     (7 tests)
✓ tests/schema.test.ts  (35 tests)

Test Files  2 passed (2)
Tests  42 passed (42)
```

### Schema Tests (`tests/schema.test.ts`)

35 unit tests covering:

- Each validator function (first_name, last_name, insurance_number, license_plate, location)
- Valid inputs with normalization
- Invalid inputs with appropriate error messages
- Edge cases (empty, too long, special characters)

### FSM Tests (`tests/fsm.test.ts`)

7 tests covering:

- Yes/No recognition helpers
- Change command parsing
- Invalid change command detection

**Note**: All tests run with `useEmojis=false` for deterministic output.

## Key Features & Design

### Deterministic FSM with State Tracking

- **10 states**: welcome, first_name, last_name, insurance_number, license_plate, location, confirm, invalid_change, done, cancelled
- **Last state memory**: Bot remembers where you were before a change command
- **Smart returns**: After changing a field, bot returns you to where you were

### Robust Validation

- Regex-based validators with clear error messages
- Zod schema enforcement
- Normalization before validation (uppercase, trim, collapse spaces)
- Example-driven error messages

### User-Friendly UX

- Conversational tone with optional emojis
- Change any **already-asked** field at any time
- Invalid change command handling with helpful prompts
- Confirmation screen before saving
- Progress feedback ("We are almost there!")

### Technical Highlights

1. **Node.js ≥18**: Uses native `node:readline/promises`
2. **No Network**: 100% offline, deterministic validation
3. **Single Session**: One conversation per process run
4. **UTF-8 Support**: Accepts accented characters and international names
5. **Case Insensitive**: Insurance numbers and plates normalized to uppercase
6. **Graceful Cancellation**: User can exit at welcome with "no"
7. **Idempotent Changes**: Change commands can be used repeatedly
8. **File Overwrite**: Each run creates new timestamped file (no overwrites)
9. **TypeScript Strict Mode**: Full type safety
10. **ESM Modules**: Modern JavaScript standard

## Output Format

JSON files are written to `./out/session_<timestamp>.json`:

```json
{
  "first_name": "Ana",
  "last_name": "García",
  "insurance_number": "AN12345678",
  "license_plate": "1234ABC",
  "location": "Madrid, Gran Vía 12"
}
```

The JSON is also echoed to stdout for immediate visibility.

## Development Roadmap

### +1 Day Enhancements

- [ ] Add internationalization (i18n) support for Spanish/English
- [ ] Configurable validation rules via JSON config file
- [ ] History/undo command to revert last change
- [ ] Enhanced error messages with suggestions
- [ ] Progress indicator (e.g., "Step 2 of 5")

### +10 Days Features

- [ ] Database persistence (SQLite) with session history
- [ ] Multi-session support with resume capability
- [ ] Web UI dashboard for viewing submitted cases
- [ ] Export to CSV/PDF formats
- [ ] Admin panel for configuring fields and validators
- [ ] Analytics dashboard (submission times, common errors)
- [ ] Integration with external insurance APIs
- [ ] Role-based access control (RBAC)
- [ ] Automated testing with Playwright for E2E flows
- [ ] Docker containerization and CI/CD pipeline


## Assumptions

- **Location** is accepted as free text (street/city or a Maps link). If a channel shares GPS later, we’ll parse lat/long.
- **License plates** use a market-agnostic validator for the demo (5–10 alphanum + dash). Country-specific rules can replace it.
- **Names** allow accents, apostrophes, and hyphens; demo length is 2–30 chars to avoid edge cases. This limit is configurable.
- **Single-session CLI**: one conversation per run; voice/web channels are out of scope for this demo.
- **No external services**: offline-only; JSON persisted locally under `./out/`.


## LLM Risk Mitigation

- **No LLM in the control loop**: the FSM is deterministic; only validated values progress.
- **Strict schema + regex**: inputs are normalized and validated; invalid moves are rejected with specific guidance.
- **Confirmation echo**: user verifies a structured summary before saving.
- **Deterministic logs/tests**: emojis are disabled in CI; outputs are stable and auditable.
- **If adding NLU later**: treat it as advisory extraction only; the FSM/validators remain the gatekeepers.


## Troubleshooting

### "Module not found" errors

Ensure you're using Node.js ≥18 and have run `npm install`.

### "Invalid insurance number" false positives

Check that input matches `^(A|AN)(\d{8}|\d{10})$` exactly (no spaces).

### Emojis not displaying

Update terminal to support Unicode, or set `useEmojis = false` in config.

### Tests failing

Ensure tests import mocked config with `useEmojis = false`.

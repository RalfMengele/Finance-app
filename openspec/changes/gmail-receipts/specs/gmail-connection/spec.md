# Spec Delta

## Purpose

Fetches receipt emails from the user's Gmail through a separate helper, so that the app can use them without going online.

## ADDED Requirements

### Requirement: Connect Gmail once
The helper SHALL let the user connect one Gmail account by signing in with Google in the browser, and SHALL ask only for permission to read emails.

#### Scenario: Successful sign-in
- **WHEN** the user runs the connect command and agrees on Google's page
- **THEN** the helper confirms the connection
- **AND** the Receipts page shows Gmail as connected with the account's address

#### Scenario: Sign-in cancelled
- **WHEN** the user declines on Google's page
- **THEN** no access key is stored and the Receipts page shows Gmail as not connected

### Requirement: Protect the access key
The helper SHALL store the access key encrypted for the user's Windows account, and SHALL NOT write it to the shared folder, the project folder or a log.

#### Scenario: Key on disk
- **WHEN** Gmail is connected
- **THEN** the stored file does not contain the key in readable form
- **AND** the key appears in no file of the shared folder or the project folder

### Requirement: Disconnect Gmail
The helper SHALL let the user disconnect Gmail, which revokes the access at Google and deletes the key. Stored receipts SHALL stay.

#### Scenario: Disconnect
- **WHEN** the user runs the disconnect command with 20 receipts stored
- **THEN** the key is deleted and Gmail is shown as not connected
- **AND** all 20 receipts are still in the app

#### Scenario: Disconnect while offline
- **WHEN** the user disconnects and Google cannot be reached
- **THEN** the key is deleted
- **AND** the helper says that the access should also be removed in the Google account, with the address of that page

### Requirement: Fetch as part of an import
The system SHALL ask the helper for new emails after each successful CSV import, and when the user selects "Fetch now". The request SHALL NOT contain any transaction data.

#### Scenario: Import starts a fetch
- **WHEN** an import succeeds, Gmail is connected and 3 new emails have the label
- **THEN** the 3 emails are fetched and stored as receipts without another action

#### Scenario: Content of the request
- **WHEN** the app asks the helper to fetch
- **THEN** the request holds only an id and a time

#### Scenario: Nothing asked
- **WHEN** the helper is running and there is no request
- **THEN** it does not contact Google

### Requirement: Fetch only labelled emails
The helper SHALL fetch only emails with the Gmail label `Finance`, and each of them only once. Attachments SHALL be included.

#### Scenario: Email without the label
- **WHEN** the mailbox has one email with the label and one without it
- **THEN** only the labelled email is fetched

#### Scenario: Old email labelled later
- **WHEN** the user adds the label to an email from last year after earlier fetches
- **THEN** the next fetch includes it

#### Scenario: Second fetch
- **WHEN** a fetch runs again and no email was labelled since
- **THEN** no email is fetched

#### Scenario: Label does not exist
- **WHEN** the mailbox has no label `Finance`
- **THEN** the Receipts page says so and names the label to create

### Requirement: Import does not depend on Gmail
The system SHALL finish an import without waiting for Gmail, whatever the state of the helper or the connection.

#### Scenario: Helper is not running
- **WHEN** a CSV is imported while the helper is not running
- **THEN** the import succeeds and shows its result
- **AND** the app says that receipts will follow once the helper runs

#### Scenario: Helper starts later
- **WHEN** the helper starts while a request is waiting
- **THEN** it fetches the new emails

#### Scenario: Connection is lost during a fetch
- **WHEN** the internet connection fails after 4 of 10 emails
- **THEN** the 4 emails are kept
- **AND** the next fetch gets the other 6

### Requirement: Show the state of the connection
The app SHALL show whether Gmail is connected, when receipts were last fetched, and what the user can do if fetching failed.

#### Scenario: Access has ended
- **WHEN** Google refuses the key because it expired or was revoked
- **THEN** the Receipts page says that Gmail must be connected again and shows the command

#### Scenario: No internet
- **WHEN** a fetch fails because Google cannot be reached
- **THEN** the Receipts page says so and offers "Fetch now"

### Requirement: Contact Google only
The helper SHALL connect only to Google's sign-in and Gmail addresses, and SHALL only read from Gmail.

#### Scenario: Complete run
- **WHEN** the helper connects an account, fetches emails and disconnects
- **THEN** every connection goes to one of the listed Google addresses
- **AND** no request changes, sends or deletes an email

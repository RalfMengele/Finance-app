# local-hosting Specification

## Purpose

Defines how the app runs on the user's own PC, keeps financial data private by staying offline, and preserves that data between sessions.

## Requirements

### Requirement: Start with one command
The system SHALL start its frontend, backend and database as separate Docker containers with a single documented command.

#### Scenario: First start
- **WHEN** the containers have been built and the user runs the start command
- **THEN** the app opens in a browser at the documented local address
- **AND** it shows an empty transaction list with a prompt to import a file

#### Scenario: Database is still starting
- **WHEN** the user opens the app before the database is ready
- **THEN** the app says that it is starting
- **AND** it becomes usable without a manual restart

### Requirement: Reachable only from this PC
The system SHALL accept connections only from the PC it runs on, and SHALL NOT expose the backend or database outside the containers' private network.

#### Scenario: Another device on the home network
- **WHEN** another device opens the PC's network address on the app's port
- **THEN** the connection fails

### Requirement: No internet connections
The running system SHALL work without internet access and SHALL NOT make connections to the internet from its containers or its web pages.

#### Scenario: PC is offline
- **WHEN** the built app is started and used while the PC has no internet connection
- **THEN** every feature works and pages display correctly

#### Scenario: Container tries to connect out
- **WHEN** a process in any of the app's containers tries to reach an internet address
- **THEN** the connection fails

#### Scenario: Page loads
- **WHEN** any page of the app is opened
- **THEN** the browser requests files and data only from the app's local address

### Requirement: Other websites cannot use the app
The system SHALL refuse requests to its data that come from another website open in the user's browser.

#### Scenario: Another website sends a request
- **WHEN** a page from another website sends a request to the app's local address
- **THEN** the app refuses it and no data is read or changed

### Requirement: Data survives restarts
The system SHALL keep imported transactions when the containers are stopped, restarted or rebuilt.

#### Scenario: Rebuild after an import
- **WHEN** the user imports a file, then stops, rebuilds and starts the app
- **THEN** all imported transactions are still present

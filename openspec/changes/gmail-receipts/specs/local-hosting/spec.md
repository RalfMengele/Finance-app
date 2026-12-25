# Spec Delta

## MODIFIED Requirements

### Requirement: No internet connections
The running system SHALL work without internet access and SHALL NOT make connections to the internet from its containers or its web pages. Fetching receipts is done by the separate Gmail helper, which is not part of the running system and which the system does not need.

#### Scenario: PC is offline
- **WHEN** the built app is started and used while the PC has no internet connection
- **THEN** every feature except fetching new receipts works and pages display correctly

#### Scenario: Container tries to connect out
- **WHEN** a process in any of the app's containers tries to reach an internet address
- **THEN** the connection fails

#### Scenario: Page loads
- **WHEN** any page of the app is opened
- **THEN** the browser requests files and data only from the app's local address

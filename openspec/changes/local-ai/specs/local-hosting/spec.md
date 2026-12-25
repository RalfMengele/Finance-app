# Spec Delta

## MODIFIED Requirements

### Requirement: Start with one command
The system SHALL start its frontend, backend, database and local AI as separate Docker containers with a single documented command.

#### Scenario: First start
- **WHEN** the containers have been built and the user runs the start command
- **THEN** the app opens in a browser at the documented local address
- **AND** it shows an empty transaction list with a prompt to import a file

#### Scenario: Database is still starting
- **WHEN** the user opens the app before the database is ready
- **THEN** the app says that it is starting
- **AND** it becomes usable without a manual restart

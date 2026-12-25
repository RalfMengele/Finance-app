# Spec Delta

## Purpose

Runs a language model on the user's PC as part of the app, and lets other features ask it questions without any data leaving the PC.

## ADDED Requirements

### Requirement: Start and stop with the app
The system SHALL run the local AI in its own container that starts and stops with the other containers. The app SHALL be usable while the AI is still starting.

#### Scenario: Normal start
- **WHEN** the user starts the app with the documented command
- **THEN** the AI starts without another action

#### Scenario: App is ready before the AI
- **WHEN** the app is open and the AI has not finished starting
- **THEN** transactions can be imported and sorted by the learning model

### Requirement: Keep the AI private
The AI container SHALL have no internet access, SHALL be reachable only by the backend, and SHALL contain its model file, so that nothing is downloaded while the app runs.

#### Scenario: PC is offline
- **WHEN** the built app is started without an internet connection
- **THEN** the AI answers questions

#### Scenario: AI container tries to connect out
- **WHEN** a process in the AI container tries to reach an internet address
- **THEN** the connection fails

#### Scenario: Access from the PC
- **WHEN** a program on the PC, or the frontend container, tries to connect to the AI
- **THEN** the connection fails

### Requirement: Answer in a fixed format
A feature that asks the AI SHALL give its instructions, the data and the allowed format of the answer. The system SHALL pass on only answers that fit this format.

#### Scenario: Usable answer
- **WHEN** a feature asks for one bucket from a list
- **THEN** it gets a bucket from this list

#### Scenario: Answer without the right format
- **WHEN** the AI's answer does not fit the format
- **THEN** the question is asked once more
- **AND** if the second answer does not fit either, the feature is told that there is no answer

#### Scenario: Answer takes too long
- **WHEN** the AI has not answered after two minutes
- **THEN** the question is cancelled, the feature is told that there is no answer, and the next question is asked

### Requirement: Work in the background
The system SHALL ask the AI one question at a time and SHALL keep waiting questions when the app restarts. Imports and the user's choices SHALL NOT wait for the AI.

#### Scenario: Import with many questions
- **WHEN** an import leads to 40 questions
- **THEN** the import result appears without waiting for the answers

#### Scenario: Restart with waiting questions
- **WHEN** the app is restarted while 10 questions are waiting
- **THEN** these 10 questions are answered after the restart

#### Scenario: More important question
- **WHEN** 5 questions are waiting and a feature adds one that it gives a higher priority
- **THEN** the new question is asked next, after the one in progress

### Requirement: Leave room for other programs
The AI SHALL use at most half of the processor cores and at most 8 GB of memory, and SHALL free the memory of its model after five minutes without a question.

#### Scenario: Nothing to do
- **WHEN** the AI has had no question for more than five minutes
- **THEN** its container uses less than 1 GB of memory

#### Scenario: Question after a pause
- **WHEN** a question arrives after the memory was freed
- **THEN** it is answered without another action

### Requirement: Work without the AI
The system SHALL keep every other feature working when the AI is switched off, missing or failing, and SHALL show the state of the AI: working with the number of waiting questions, ready, switched off or not available.

#### Scenario: AI container fails
- **WHEN** the AI container stops while the app is running
- **THEN** the app shows the AI as not available, and importing, sorting and choosing buckets still work
- **AND** waiting questions are answered once the AI is available again

#### Scenario: Switched off
- **WHEN** the user switches the AI off
- **THEN** no more questions are asked, also after a restart
- **AND** results that are already there stay

#### Scenario: Progress
- **WHEN** 12 questions are waiting
- **THEN** the app shows that the AI is working and that 12 are left

### Requirement: Try the AI
The system SHALL let the user send an invented sample transaction to the AI, and SHALL show the answer and how long it took.

#### Scenario: Successful try
- **WHEN** the user selects "Try it" and the AI is running
- **THEN** the app shows the sample transaction, the AI's answer and the time in seconds
- **AND** no transaction or bucket changes

#### Scenario: Try without the AI
- **WHEN** the user selects "Try it" and the AI is not available
- **THEN** the app says so within ten seconds

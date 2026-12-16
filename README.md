# TaskChain

### Decentralized Task Management Application

**Create tasks. Assign responsibilities. Track progress on the blockchain.**

TaskChain is a decentralized application (DApp) built on Ethereum that allows users to create tasks, assign executors, track completion status, and manage responsibilities through smart contracts.

The application uses blockchain technology to provide transparent and verifiable task management without relying on a centralized database.

---

## Features

- **Task Creation** — Create tasks with a title and description.
- **Task Assignment** — Assign tasks to other users using their Ethereum wallet addresses.
- **Status Management** — Executors can mark their assigned tasks as completed or pending.
- **Access Control** — Only task authors can delete tasks, and only assigned executors can change their status.
- **Task Deletion** — Delete tasks using logical deletion while preserving blockchain records.
- **Task Filtering** — Filter tasks by all, active, and completed statuses.
- **Statistics** — View the total number of tasks, active tasks, and completed tasks.
- **Wallet Integration** — Connect your MetaMask wallet to interact with the application.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| Solidity | Smart contract development |
| Hardhat | Smart contract compilation, deployment, and testing |
| Scaffold-ETH 2 | Development framework |
| React | User interface |
| Next.js | Frontend framework |
| TypeScript | Application logic |
| MetaMask | Wallet connection and transaction signing |

---

## How It Works

TaskChain uses a role-based approach to task management.

Each task has two main participants:

- **Author** — Creates the task and can delete it.
- **Executor** — Receives the task and can change its completion status.

A user can be an author in one task and an executor in another.

All task operations are processed through the smart contract. Changes to task data require blockchain transactions, which are signed using the user's connected wallet.

Deleted tasks are marked as deleted rather than physically removed from blockchain storage.

---

## Project Structure

```text
scaffold-eth-2/
├── packages/
│   ├── hardhat/
│   │   ├── contracts/
│   │   │   └── TaskChain.sol
│   │   ├── deploy/
│   │   │   └── 01_deploy_task_chain.ts
│   │   └── test/
│   │       └── TaskChain.ts
│   │
│   └── nextjs/
│       ├── app/
│       │   ├── tasks/
│       │   │   └── page.tsx
│       │   └── page.tsx
│       └── contracts/
│           └── deployedContracts.ts
```

---

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- Yarn
- MetaMask browser extension

### Installation

Clone the repository:

```bash
git clone https://github.com/1pvlv1/TaskChain.git
cd TaskChain
```

Install dependencies:

```bash
yarn install
```

### Run the Local Blockchain

Start the local Ethereum development network:

```bash
yarn chain
```

### Deploy Smart Contracts

In a separate terminal, deploy the contracts:

```bash
yarn deploy
```

### Start the Frontend

In another terminal, start the application:

```bash
yarn start
```

Open the application in your browser:

```text
http://localhost:3000/tasks
```

Connect MetaMask to the local development network and use one of the available test accounts.

---

## Testing

TaskChain includes automated smart contract tests and manual application testing.

Automated tests cover:

- Task creation and data storage.
- Task creation event emission.
- Access control for task status changes.

The application was also manually tested using two different Ethereum accounts to verify task assignment, status updates, and deletion permissions.

---

## Smart Contract

The main smart contract is located at:

`packages/hardhat/contracts/TaskChain.sol`

It provides the following functions:

| Function | Description |
|---|---|
| `createTask()` | Creates a new task |
| `toggleTaskStatus()` | Changes task completion status |
| `deleteTask()` | Logically deletes a task |
| `getTasks()` | Returns the list of all tasks |

---

## License

This project was developed as an individual educational project at Ural Federal University (UrFU) as part of the Blockchain Technology Fundamentals course.


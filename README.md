# Smart contract development and testing template

A TypeScript workspace for Ethereum smart contracts. Deploy contracts, work with named wallets, and run scenario-based tests against the same workspace.

## Tech stack

- Bun
- Viem
- Hardhat
- Cucumber / Gherkin

## Features

- [Workspace](libs/workspace/workspace.ts): contract deployment, transaction receipts, named accounts, and shared test state.
- [Viem adapter](libs/workspace/utils/viemAdapter.ts): connects the workspace to Hardhat's public and wallet clients.
- [Scenario example](features/steps/test.feature) and [step definitions](features/step_definitions/steps/test.ts): a starting point for Gherkin tests.
- [Typed configuration](shared/config/data.ts): networks, accounts, ABIs, and deployment metadata.

## Template architecture

The template brings together scenario definitions, accounts, configuration, and contract interactions. The included scenario initializes the workspace; the workspace code also exposes deployment and contract read/write helpers.

```mermaid
flowchart TB
    Scenario["Gherkin scenario"] --> Steps["Cucumber step definitions"]
    Steps -->|"Initialize and use"| Workspace["Workspace"]
    Config["YAML and typed configuration"] -->|"Load settings"| Workspace
    Config -->|"Configure network"| Hardhat["Hardhat + Viem plugin"]
    Contracts["Solidity sources"] -->|"Compile"| Hardhat
    Hardhat -->|"Supply clients and artifacts"| Workspace
    Workspace -->|"Track named wallets, deployments and test state"| State["Scenario state"]
    Workspace --> Adapter["Viem adapter"]
    Adapter -->|"Wrap public and wallet clients"| Clients["Viem clients"]
    Clients -->|"Deploy, read, write and fetch receipts"| EVM["Configured EVM network"]
```

- [Gherkin scenario](features/steps/test.feature) and [step definitions](features/step_definitions/steps/test.ts) show the entry point.
- [Workspace](libs/workspace/workspace.ts) tracks named wallets and deployed contracts and handles operations such as deployment receipts.
- [Viem adapter](libs/workspace/utils/viemAdapter.ts) adapts the Hardhat clients for workspace use.
- [Configuration loader](shared/config/config.ts) merges YAML data; [types](shared/config/data.ts) describe the settings used by the workspace.

The diagram describes the archived code, not a verified build or a live deployment.

## Template development

This is a historical snapshot, not an actively maintained starter kit. The commands below are retained for reference and haven't been tested on this snapshot.

### Dependencies

```sh
bun install
```

### Test

```sh
bun run test:hardhat
```

## License

[MIT](LICENSE).

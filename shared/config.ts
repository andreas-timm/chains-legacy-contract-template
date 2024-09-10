import { HDAccountsUserConfig } from 'hardhat/src/types/config'
import { Address } from 'viem'
import { Config } from '@andreas-timm/config-ts'

export interface Chain {
    name: string
    title?: string
    rpc: string[]
    chainId?: number
    faucets?: string[]
    explorers?: Record<string, any>[]
}

export interface ChainDevCollection {
    ganache?: Chain
    hardhat?: Chain
}

export interface ChainCollection {
    'scr-sepolia': Chain
    arb1: Chain
    base: Chain
    berachainArtio: Chain
    blastmainnet: Chain
    blastsepolia: Chain
    eth: Chain
    linea: Chain
    matic: Chain
    optrust: Chain
    scr: Chain
    sep: Chain
    zkevm: Chain
    zksync: Chain
    zora: Chain
}

export type ChainCollectionKeys = keyof ChainCollection
export type ChainDevCollectionKeys = keyof ChainDevCollection
export type ChainAllCollectionKeys = ChainCollectionKeys | ChainDevCollectionKeys

export interface Account {
    name: string
    key?: `0x${string}`
    address?: `0x${string}`
    entropyPlain?: string
}

export interface AccountCollection {
    // group: Record<string, Account[]>
    chain: Record<string, Account>
}

// export interface ConfigParameters {
//     added: string[]
//     gsm?: {
//         project: string
//         secret: string
//     }
// }
//
// // interface Cache {
// //     basePath: string
// //     ttl: Record<string, number>
// // }
//
export type DeployedDataPath = {
    default: string
    chain: Partial<Record<ChainAllCollectionKeys, string>>
}
export type Version = 'legacy' | `${string}.${string}.${string}`
export type DeployedConnectedMeta = '_'
export type DeployedConnected = Partial<Record<DeployedConnectedMeta, any>>
export type DeployedContractVersion = Partial<Record<ChainAllCollectionKeys, Address>> & DeployedConnected
export type DeployedContract = Partial<Record<Version, DeployedContractVersion>>

export type ContractAlias =
    | 'groupChats'
    | 'gov'
    | 'introNFTs_1'
    | 'introNFTs_2'
    | 'introNFTs_3'
    | 'introNFTs_4'
    | 'introNFTs_5'
    | 'introNFTs_6'
    | 'introNFTs_7'
    | 'ref'
    | 'club'
    // ---- bundle ----
    | 'payment'
    // | 'categories'
    // | 'categoriesLib'
    | 'news'
    | 'newsLib'
    | 'comments'
    | 'commentsLib'
    | 'editApprover'
    | 'editApproverRequest'
    | 'addRequestWhitelist'
    | 'editApproverHistory'
    | 'fee'
    | 'claim'
    | 'game'
    | 'whitelistAddress'
    | 'whitelistErc'
    | 'whitelistNft721'
    | 'whitelistNft721Id'
    | 'whitelistNft1155'
    | 'whitelistPool'
    | 'whitelistPoolAdmin'
    | 'whitelistProxy'

export type DeployedContracts = Record<ContractAlias, DeployedContract>

export interface ContractConfig {
    data: Partial<Record<ContractAlias, { name: string }>>
    abi?: Record<string, string[]>
    deployed_config_path: DeployedDataPath
    deployed: Partial<DeployedContracts>
    admins?: `0x${string}`[]
}

export interface ChainDataChain {
    main?: string
    accounts?: HDAccountsUserConfig
    rpc_index?: number
}

export interface ChainData {
    chain_lists_repo_dir?: string
    chain_data_file_path: string
    chain_file_path: string
    accounts?: HDAccountsUserConfig | string | string[]
    chain: Record<ChainAllCollectionKeys, ChainDataChain>
}

// export type TestAccounts = 'super_admin' | 'admin' | 'userA' | 'userB' | 'userC' | 'userD'
//
// export interface Test {
//     accounts: Record<TestAccounts, number | `0x${string}`>
// }
//
// export interface Cache {
//     hash: `0x${string}`
// }

export interface ConfigContracts extends Config {
    contract: ContractConfig
    chain: ChainCollection & ChainDevCollection
    chain_data?: ChainData
    account?: AccountCollection
    // test?: Test
    // cache?: Cache
    // args: Args
}

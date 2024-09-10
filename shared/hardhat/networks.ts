import { NetworksUserConfig, HDAccountsUserConfig } from 'hardhat/types'
import { ChainAllCollectionKeys, ChainDataChain, ConfigContracts } from '@shared/config'
import { execSync } from 'child_process'

export function checkPassShow(value: string) {
    if (value.startsWith('shell:')) {
        value = execSync(value.slice(6), {
            stdio: ['inherit', 'pipe', 'pipe'],
            encoding: 'utf-8',
        }).trim()
    }
    return value
}

export function getNetworks(config: ConfigContracts, onlySelected = true) {
    let networks: NetworksUserConfig = { hardhat: { chainId: 1337 } }

    let globalAccounts: string[] | HDAccountsUserConfig
    let chainDataGlobalAccounts = config.chain_data?.accounts
    if (typeof chainDataGlobalAccounts === 'string') {
        globalAccounts = checkPassShow(chainDataGlobalAccounts).split(/\s*[,\n]\s*/gm)
    } else if (Array.isArray(chainDataGlobalAccounts)) {
        globalAccounts = chainDataGlobalAccounts
    }

    let network: string | null = null
    if (onlySelected) {
        if (process.env.HARDHAT_NETWORK) {
            network = process.env.HARDHAT_NETWORK
        } else {
            const networkArgIndex = process.argv.indexOf('--network')
            if (networkArgIndex == -1) {
                network = 'hardhat'
            } else {
                network = process.argv[networkArgIndex + 1]
            }
        }
    }

    Object.entries(config.chain).forEach(([chain, data]) => {
        if (network !== null && network !== chain) {
            return
        }

        const rpcIndex = config.chain_data?.chain[chain as ChainAllCollectionKeys]?.rpc_index
        let url: string
        if (rpcIndex) {
            url = data.rpc[rpcIndex]
        } else {
            url = data.rpc.filter((rpc: string) => rpc.indexOf('INFURA_API_KEY') == -1)[0]
        }

        let networkData: { chainId: number; url: string; accounts?: any; timeout: number } = {
            chainId: data.chainId,
            url,
            timeout: 80000,
        }

        if (config.chain_data?.chain) {
            const chainKey = chain as ChainAllCollectionKeys
            const chainData = config.chain_data?.chain as Record<ChainAllCollectionKeys, ChainDataChain>
            if (chainData[chainKey]?.accounts) {
                let accounts = chainData[chainKey].accounts as HDAccountsUserConfig
                if (accounts.hasOwnProperty('mnemonic')) {
                    accounts.mnemonic = checkPassShow(accounts.mnemonic!)
                }
                networkData.accounts = accounts
            } else if (globalAccounts) {
                networkData.accounts = globalAccounts
            }
        }

        networks[chain] = networkData
    })

    return networks
}

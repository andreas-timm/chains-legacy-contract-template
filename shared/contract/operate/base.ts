import hre from 'hardhat'
import { PublicClient, WalletClient } from '@nomicfoundation/hardhat-viem/types'
import { Address, formatEther } from 'viem'
import { getConfig } from '@andreas-timm/config-ts'
import { ConfigContracts, ChainAllCollectionKeys, ContractAlias, Version } from '@shared/config'
import { expect } from 'chai'
import { int32ToVer, verToInt32 } from '@shared/version'

export class Base {
    config!: ConfigContracts
    isExtern = false
    network!: ChainAllCollectionKeys
    walletClients!: WalletClient[]
    publicClient!: PublicClient
    deployer!: WalletClient
    now!: Date
    fileNameTimestamp!: string
    balance: Record<string, bigint[]> = {}

    constructor() {
        this.config = getConfig<ConfigContracts>()
        this.network = hre.network.name as ChainAllCollectionKeys
        this.isExtern = ['hardhat', 'ganache'].indexOf(this.network) === -1
        this.now = new Date()
        this.fileNameTimestamp = this.now.toISOString().replace(/[T:.]/g, '-')
    }

    async init() {
        this.walletClients = await hre.viem.getWalletClients()
        this.publicClient = await hre.viem.getPublicClient()
        this.deployer = this.walletClients[0]
    }

    formatEther(value: bigint): string {
        return parseFloat(formatEther(value)).toFixed(8)
    }

    async saveBalance(name: string, address: `0x${string}`) {
        if (!this.balance[name]) {
            this.balance[name] = []
        }
        const balance = await this.publicClient.getBalance({ address })
        const diff =
            this.balance[name].length > 0
                ? ` (${this.formatEther(balance - this.balance[name].slice(-1)[0])}Ξ)`
                : ''
        this.balance[name].push(balance)
        console.log(`balance_${name}_${this.balance[name].length - 1}: ${this.formatEther(balance)}Ξ${diff}`)
    }

    async sendTransaction(name: string, from: WalletClient, to: `0x${string}`, value: bigint) {
        const hash = await from.sendTransaction({ to, value })
        await this.publicClient.waitForTransactionReceipt({ hash })
        console.log(`send_transaction/${name}: ${to} ${formatEther(value)}Ξ`)
    }

    eql(a: any, b: any) {
        let fail = true
        try {
            expect(a).to.eql(b)
            fail = false
        } catch {}
        return !fail
    }

    getLastVersion(contractAlias: ContractAlias): Version | null {
        const deployedContract = this.config.contract.deployed[contractAlias]

        if (deployedContract === undefined) {
            return null
        }

        const allVersions = Object.entries(deployedContract)
            .filter(
                ([_, deployed]) => deployed![this.network] !== undefined && deployed![this.network] !== '0x0',
            )
            .map(([version, _]) => (version == 'legacy' ? 0 : verToInt32(version)))
            .sort()
            .map((version) => (version == 0 ? 'legacy' : int32ToVer(version)))

        if (allVersions.length === 0) {
            return null
        }

        return allVersions.slice(-1)[0] as Version
    }

    async getDeployedAddress(
        contractAlias: ContractAlias,
        version: Version,
        network: ChainAllCollectionKeys,
    ): Promise<Address | null> {
        const deployedContract = this.config.contract.deployed[contractAlias]

        if (deployedContract === undefined) {
            return null
        }

        const deployedContractVersion = deployedContract[version]
        if (deployedContractVersion === undefined) {
            return null
        }

        return deployedContractVersion[network] ?? null
    }
}

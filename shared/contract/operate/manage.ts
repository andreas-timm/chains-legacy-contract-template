import { Base } from './base'
import { ContractAlias, Version } from '@shared/config'
import hre from 'hardhat'
import { GetContractReturnType, WalletClient } from '@nomicfoundation/hardhat-viem/types'
import { getKeccak } from '@shared/contract/utils'
import { Address, parseEther } from 'viem'

export class Manage extends Base {
    contract: string
    version: Version | null
    logFile: string | null = null

    constructor(
        public contractAlias: ContractAlias,
        version: Version | 'last',
    ) {
        super()
        this.contract = this.setContract()
        this.version = version === 'last' ? this.getLastVersion(contractAlias) : version
    }

    setContract() {
        const contract = this.config.contract.data[this.contractAlias]?.name
        if (!contract) {
            throw new Error(`Contract data not found for ${this.contractAlias}`)
        }
        return contract
    }

    async getDeployedContract(version: Version) {
        const address = await this.getDeployedAddress(this.contractAlias, version, this.network)
        return address ? await hre.viem.getContractAt(this.contract, address) : null
    }

    async getContract() {
        if (this.version === null) {
            throw new Error(`Contract ${this.contractAlias} not deployed`)
        }
        const contract = await this.getDeployedContract(this.version)
        if (!contract) {
            throw new Error(`Contract ${this.contractAlias} not deployed for ${this.version}`)
        }
        return contract
    }

    async grantRole(params: {
        namespace?: `0x${string}`
        deployer: WalletClient
        contract: GetContractReturnType
        role: `0x${string}`
        address: Address
    }) {
        const grantParams =
            params.namespace === undefined
                ? [params.role, params.address]
                : [params.namespace, params.role, params.address]

        const hash = await params.contract.write.grantRole(grantParams, {
            account: params.deployer.account,
        })
        return await this.publicClient.waitForTransactionReceipt({ hash })
    }

    async grantRoles(params: {
        namespace?: `0x${string}`
        deployer: WalletClient
        contract: GetContractReturnType
        roles: `0x${string}`[]
        addresses: Address[]
    }) {
        const grantParams =
            params.namespace === undefined
                ? [params.roles, params.addresses]
                : [params.namespace, params.roles, params.addresses]

        const hash = await params.contract.write.grantRoles(grantParams, {
            account: params.deployer.account,
        })
        return await this.publicClient.waitForTransactionReceipt({ hash })
    }

    async grantAdmins(params?: {
        namespace?: `0x${string}`
        deployer?: WalletClient
        contract?: GetContractReturnType
        onlyBatch?: boolean
    }) {
        if (params === undefined) {
            params = {}
        }

        if (params.deployer === undefined) {
            params.deployer = this.walletClients[0]
        }
        if (params.contract === undefined) {
            params.contract = await this.getContract()
        }

        const admins = this.config.contract.admins
        if (!admins || admins.length === 0) {
            console.log('# Warning: ⚠️ No admins found')
            return
        }
        const adminRole = getKeccak()

        // hash = await contract.write.revokeRole([adminRole, admins[0]], {
        //     account: deployer.account,
        // })
        // res = await this.publicClient.waitForTransactionReceipt({ hash })
        // console.log('res:', res)

        let status: string
        let isGranted: boolean

        console.log('grant_admin_role:')

        for await (const adminAddress of admins) {
            isGranted = (await params.contract.read.hasRole(
                params.namespace === undefined
                    ? [adminRole, adminAddress]
                    : [params.namespace, adminRole, adminAddress],
            )) as boolean

            if (isGranted) {
                status = '⚠️ already granted'
            } else {
                status = '✅ granted'

                if (params.onlyBatch === true) {
                    await this.grantRoles({
                        namespace: params.namespace,
                        deployer: params.deployer,
                        contract: params.contract,
                        roles: [adminRole],
                        addresses: [adminAddress],
                    })
                } else {
                    await this.grantRole({
                        namespace: params.namespace,
                        deployer: params.deployer,
                        contract: params.contract,
                        role: adminRole,
                        address: adminAddress,
                    })
                }
            }

            console.log(`  - address: '${adminAddress}'`)
            console.log(`    status: ${status}`)
            if (params.namespace !== undefined) {
                console.log(`    namespace: ${params.namespace}`)
            }
        }
    }

    // getTestClients(): WalletClient[] {
    //     return []
    // }

    // async checkBalances(process = false, transfer = false) {
    //     if (!process) return
    //     const clients = this.getTestClients()
    //     const [admin, _, userB, userC, userD] = clients
    //     const clientNames = ['admin', 'userA', 'userB', 'userC', 'userD']
    //     let name: string, client: WalletClient, balance: bigint
    //
    //     if (transfer) {
    //         await this.sendTransaction('admin_to_B', admin, userB.account.address, parseEther('0.001'))
    //         await this.sendTransaction('admin_to_C', admin, userC.account.address, parseEther('0.001'))
    //         await this.sendTransaction('admin_to_D', admin, userD.account.address, parseEther('0.001'))
    //     }
    //
    //     for (const index in clientNames) {
    //         name = clientNames[index]
    //         client = clients[index]
    //         balance = await this.publicClient.getBalance({ address: client.account.address })
    //         console.log(`${name} (${client.account.address}): ${this.formatEther(balance)}Ξ`)
    //     }
    // }

    async initManagement() {
        await this.init()

        if (this.isExtern) {
            this.logFile = `management/${this.contractAlias}/${this.network}/${this.fileNameTimestamp}.yaml`
        }

        console.log('---')
        console.log(`log_file: ${this.logFile}`)
        console.log(`contract: ${this.contractAlias}`)
    }

    async operations() {}

    async run() {
        await this.initManagement()
        await this.operations()
        return this
    }
}

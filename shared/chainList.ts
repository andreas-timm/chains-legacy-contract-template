import { getConfig } from '@andreas-timm/config-ts'
import { ChainCollectionKeys, ConfigContracts } from '@shared/config'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { load, dump } from 'js-yaml'
import path from 'node:path'
import { Table } from 'console-table-printer'
import { expandHome } from './utils'

const config = getConfig<ConfigContracts>()

interface Chain {
    name: string
    shortName: string
    title?: string
    chain: string
    faucets: string[]
    chainId: number
    rpc: string[]
    explorers: Record<string, any>[]
}

function getChains() {
    const configChainListRepoDir = config.chain_data?.chain_lists_repo_dir
    if (!configChainListRepoDir) {
        console.log('# Warning: "chain_data.chain_lists_repo_dir" is not set in config')
        return []
    }
    const chainsDataDir = expandHome(path.join(configChainListRepoDir, '_data/chains'))
    return readdirSync(chainsDataDir).map((file) =>
        JSON.parse(readFileSync(path.join(chainsDataDir, file), 'utf-8')),
    ) as Chain[]
}

function genChains(chains: Chain[]) {
    const chainData = getChainData()
    const table = new Table({
        style: {
            headerTop: {
                left: '',
                mid: '',
                right: '',
                other: '',
            },
            headerBottom: {
                left: '',
                mid: '',
                right: '',
                other: '',
            },
            tableBottom: {
                left: '',
                mid: '',
                right: '',
                other: '',
            },
            vertical: '',
        },
        columns: [
            { name: 'Short name', alignment: 'left' },
            { name: 'ChainId', alignment: 'right' },
            { name: 'Name', alignment: 'left' },
            { name: 'Chain', alignment: 'left' },
            { name: 'Test for', alignment: 'left' },
        ],
    })

    chains.forEach((chain) => {
        const title = chain.title && chain.title != chain.name ? ` / ${chain.title}` : ''
        const testFor = chainData.chain_data.chain[chain.shortName]?.main
        table.addRow({
            'Short name': chain.shortName,
            ChainId: chain.chainId,
            Name: `${chain.name}${title}`,
            Chain: chain.chain,
            'Test for': testFor ?? '',
        })
    })

    const out = table.render().replace(/\u001b[^m]*?m/g, '')
    const lines = out.split('\n')
    const headLine = lines[1]
    return [headLine, '-'.repeat(headLine.length), ...lines.slice(3, -1)]
        .map((line) => line.slice(1, -1))
        .join('\n')
}

function getChainData() {
    const chainListFile = path.join(config.root_dir, config.chain_data!.chain_data_file_path)
    return load(readFileSync(chainListFile, 'utf-8')) as { chain_data: { chain: Record<string, any> } }
}

function grepShortNames(pattern: string | RegExp) {
    genChains(
        getChains().filter(
            (chain) =>
                chain.shortName.search(pattern) !== -1 ||
                chain.name.search(pattern) !== -1 ||
                (chain.title ? chain.title.search(pattern) !== -1 : false),
        ),
    )
}

function getUsedChainShortNames() {
    return Object.getOwnPropertyNames(getChainData().chain_data.chain) as ChainCollectionKeys[]
}

function getUsedChains() {
    const usedChains = getUsedChainShortNames()

    let keysToFind = [...usedChains]
    const resultMap: Record<ChainCollectionKeys, Chain> = {} as Record<ChainCollectionKeys, Chain>

    getChains().find((chain) => {
        const key = chain.shortName as ChainCollectionKeys
        const index = usedChains.indexOf(key)
        if (index > -1) {
            resultMap[key] = chain
            keysToFind.splice(index, 1)
        }
        return keysToFind.length == 0
    })

    return usedChains.map((key) => resultMap[key])
}

function updateReadme(chainsTable: string) {
    const readmePath = path.join(config.root_dir, 'README.md')
    const readmeLines = readFileSync(readmePath, 'utf-8').split('\n')
    const usedChainIndex = readmeLines.findIndex((line) => line.startsWith('## Used chains'))
    const npmRunIndex =
        usedChainIndex +
        readmeLines.slice(usedChainIndex).findIndex((line) => line.startsWith('npm run chainList'))
    const endChainListIndex =
        npmRunIndex + readmeLines.slice(npmRunIndex).findIndex((line) => line.startsWith('```'))

    const readme = [
        ...readmeLines.slice(0, npmRunIndex + 2),
        chainsTable,
        ...readmeLines.slice(endChainListIndex),
    ]

    writeFileSync(readmePath, readme.join('\n'))
    console.log('README is updated')
}

function genUsedChains() {
    const chainsTable = genChains(getUsedChains())
    console.log(chainsTable)

    updateReadme(chainsTable)
}

function updateChainList() {
    const configChain = getUsedChains().reduce((acc: Record<string, any>, chain) => {
        let data: Record<any, any> = {
            name: chain.name,
            chainId: chain.chainId,
            rpc: chain.rpc,
            faucets: chain.faucets,
            explorers: chain.explorers,
        }
        if (chain.title) {
            data.title = chain.title
        }
        acc[chain.shortName] = data
        return acc
    }, {})
    const chainFile = path.join(config.root_dir, config.chain_data!.chain_file_path)
    const content = [
        '# Generated config chain list by `shared/chainList.ts`, based on "https://github.com/ethereum-lists/chains.git"',
        dump({ chain: configChain }),
    ].join('\n')
    writeFileSync(chainFile, content)
    console.log(`Chains: ${Object.keys(configChain).join(', ')}`)
    console.log(`✅ Config chain file is wrote: ${chainFile}`)
}

function showAllSearch() {
    // prettier-ignore
    const patterns = [
        /zk/i,
        /mum/i,
        /scroll/i,
        /sepolia/i,
        /polygon/i,
        /ether/i,
        /base/i,
    ]
    patterns.forEach((pattern) => {
        console.log(pattern)
        grepShortNames(pattern)
    })
}

if (process.argv.length == 3 && process.argv[2] == 'update') {
    updateChainList()
} else {
    if (process.argv.length == 3 && process.argv[2] == 'show-all') {
        showAllSearch()
    }
    genUsedChains()
}

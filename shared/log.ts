#!/usr/bin/env node

import path from 'path'
import { mkdirSync, openSync, writeSync } from 'fs'
import yaml from 'js-yaml'

const rootDir = path.resolve(path.join(__dirname, '..'))
const logsDir = path.join(rootDir, 'data/logs')
const now = new Date().toISOString().replace(/[T:.]/g, '-')
let outFile: number | undefined | null

function onData(chunk: Buffer) {
    let chunkString = chunk.toString()

    const lines = chunkString.split('\n')
    lines.forEach((line, index) => {
        if (line.startsWith('deployed_bytecode:') && line.length > 80) {
            line = `${line.slice(0, 80)}‥`
        }
        const end = index === lines.length - 1 ? '' : '\n'
        process.stdout.write(`${line}${end}`)
    })

    if (outFile !== null) {
        if (outFile === undefined) {
            let outFilePath: string = ''
            if (chunkString.startsWith('log_file:')) {
                const data = yaml.load(chunkString) as { log_file: string | null }
                if (data.log_file === null) {
                    outFile = null
                    console.log('# ℹ️ Logging disabled')
                    return
                } else if (data.log_file) {
                    outFilePath = path.join(logsDir, data.log_file)
                }
            } else {
                outFilePath = path.join(logsDir, `${now}.log`)
            }
            mkdirSync(path.dirname(outFilePath), { recursive: true })
            outFile = openSync(outFilePath, 'w')
        }
        writeSync(outFile, chunk)
    }
}

process.stdin.resume()
process.stdin.setEncoding('utf8')
process.stdin.on('data', onData)

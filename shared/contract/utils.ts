import { keccak256, encodePacked } from 'viem'
import { int32ToVer } from '@shared/version'
import { readFileSync } from 'fs'
import path from 'path'

export const UINT32_DISCRETION = 4294967295n
export const UINT32_OP_PRECISION = 10e6
export const UINT16 = 65535

export const oneAddress = '0x0000000000000000000000000000000000000001' as const as `0x${string}`

export function getKeccak(value?: `0x${string}`): `0x${string}` {
    return value ? keccak256(value) : `0x${'0'.repeat(64)}`
}

export function getRoleId(name: string): `0x${string}` {
    if (['DEFAULT_ADMIN_ROLE', 'admins'].indexOf(name) > -1) {
        name = ''
    }
    return getKeccak(encodePacked(['string'], [name]))
}

export function toUint32Discretion(value: number): bigint {
    return (BigInt(value * UINT32_OP_PRECISION) * UINT32_DISCRETION) / BigInt(UINT32_OP_PRECISION)
}

export function fromUint64Discretion(value: bigint): number {
    const valueNumber =
        Number((value * BigInt(UINT32_OP_PRECISION)) / UINT32_DISCRETION) / UINT32_OP_PRECISION
    return parseFloat(valueNumber.toFixed(6))
}

export function getContractSourceVersion(sourceFilePath: string) {
    const contractSource = readFileSync(sourceFilePath, 'utf-8')
    const versionMatch = contractSource.match(/uint32 public constant version = (\d+)/)
    if (!versionMatch) {
        throw new Error('❌ Contract source version not found')
    }
    return int32ToVer(parseInt(versionMatch[1]))
}

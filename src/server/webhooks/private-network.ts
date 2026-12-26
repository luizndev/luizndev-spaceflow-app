import { BlockList, isIP } from 'node:net'

type Subnet = [address: string, prefix: number]

const IPV4: Subnet[] = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
]
const IPV6: Subnet[] = [
  ['::', 128],
  ['::1', 128],
  ['64:ff9b::', 96],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
]

const blocked = new BlockList()
for (const [address, prefix] of IPV4) blocked.addSubnet(address, prefix, 'ipv4')
for (const [address, prefix] of IPV6) blocked.addSubnet(address, prefix, 'ipv6')

export const isPrivateAddress = (address: string) =>
  blocked.check(address, isIP(address) === 6 ? 'ipv6' : 'ipv4')

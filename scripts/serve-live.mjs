import { spawn } from 'node:child_process'

const port = process.env.PORT || '5173'
const child = spawn('python3', ['-m', 'http.server', port, '--directory', 'dist', '--bind', '0.0.0.0'], {
  stdio: 'inherit',
})

process.on('SIGINT', () => child.kill('SIGINT'))
process.on('SIGTERM', () => child.kill('SIGTERM'))

import { preview } from 'vite'

const server = await preview({
    preview: {
        port: 1510,
        host: true,
        allowedHosts: [
            'download.tournamentassistant.beatkhana.com',
            'download.tournamentassistant.shyyluna.dev',
            'download.ta.shyyluna.dev',
            'download.tournamentassistant.net',
            'localhost',
            '127.0.0.1'
        ]
    }
})
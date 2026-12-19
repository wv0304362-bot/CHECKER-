const {
    default: makeWASocket,
    useMultiFileAuthState,
    DisconnectReason,
    delay,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const NodeCache = require('node-cache');
const path = require('path');

const msgRetryCounterCache = new NodeCache();

let waSock = null;
let reconectando = false;
let statusConexaoAtual = 'OFFLINE';
let ultimoCodigoGerado = '--------';

async function iniciarWhatsApp(numeroTelefone, pastaSessao = path.join(__dirname, 'sessao_wa')) {
    if (reconectando) return ultimoCodigoGerado;
    reconectando = true;

    const { state, saveCreds } = await useMultiFileAuthState(pastaSessao);
    const { version } = await fetchLatestBaileysVersion();

    waSock = makeWASocket({
        version,
        logger: pino({ level: 'silent' }),
        printQRInTerminal: false,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(
                state.keys,
                pino({ level: 'fatal' }).child({ level: 'fatal' })
            )
        },
        markOnlineOnConnect: true,
        generateHighQualityLinkPreview: true,
        syncFullHistory: false,
        msgRetryCounterCache,
        defaultQueryTimeoutMs: 60000,
        connectTimeoutMs: 60000,
        keepAliveIntervalMs: 10000
    });

    waSock.ev.on('creds.update', saveCreds);

    waSock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect } = update;

        if (connection === 'connecting') {
            statusConexaoAtual = 'CONECTANDO...';
        } else if (connection === 'open') {
            reconectando = false;
            statusConexaoAtual = 'ONLINE';
            await waSock.sendPresenceUpdate('available').catch(() => {});
            console.log('WhatsApp conectado com sucesso!');
        } else if (connection === 'close') {
            const status = lastDisconnect?.error?.output?.statusCode;
            statusConexaoAtual = 'OFFLINE';

            if (status === DisconnectReason.loggedOut) {
                reconectando = false;
                console.log('Sessão desconectada (loggedOut). Apague a pasta da sessão para reconectar.');
                return;
            }

            if (
                status === DisconnectReason.restartRequired ||
                status === DisconnectReason.connectionLost ||
                status === DisconnectReason.timedOut ||
                status
            ) {
                setTimeout(() => {
                    reconectando = false;
                    iniciarWhatsApp(numeroTelefone, pastaSessao);
                }, 5000);
            } else {
                reconectando = false;
            }
        }
    });

    if (!state.creds.registered && numeroTelefone) {
        const numeroLimpo = numeroTelefone.replace(/[^0-9]/g, '');
        await delay(3000);
        try {
            let codigo = await waSock.requestPairingCode(numeroLimpo);
            codigo = codigo?.match(/.{1,4}/g)?.join('-') || codigo;
            ultimoCodigoGerado = codigo;
            console.log('Código de pareamento:', codigo);
            return codigo;
        } catch (error) {
            console.error('Erro ao solicitar código:', error);
        }
    }

    return ultimoCodigoGerado;
}

module.exports = {
    iniciarWhatsApp,
    getSocket: () => waSock,
    getStatus: () => ({ status: statusConexaoAtual, codigo: ultimoCodigoGerado })
};

// ============================================================
// ADAPTER (Outbound) — Server-Sent Events Push
// Real-time push to all connected browser clients
// ============================================================

const OutputPort = require('../../ports/OutputPort');

class SSEAdapter extends OutputPort {
    constructor() {
        super('sse');
        this.clients = new Set();
    }

    /**
     * Register a new SSE client connection
     */
    addClient(res) {
        res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            'Connection': 'keep-alive',
            'Access-Control-Allow-Origin': '*'
        });

        // Send initial heartbeat
        res.write(`event: connected\ndata: ${JSON.stringify({ time: new Date().toISOString(), clients: this.clients.size + 1 })}\n\n`);

        this.clients.add(res);
        console.log(`[SSE] Client connected (${this.clients.size} total)`);

        // Remove on disconnect
        res.on('close', () => {
            this.clients.delete(res);
            console.log(`[SSE] Client disconnected (${this.clients.size} remaining)`);
        });
    }

    /**
     * Push dashboard state to all connected clients
     */
    async push(dashboardState) {
        if (this.clients.size === 0) return;

        const payload = JSON.stringify(dashboardState);
        const message = `event: intel-update\ndata: ${payload}\n\n`;

        let sent = 0;
        for (const client of this.clients) {
            try {
                client.write(message);
                sent++;
            } catch (err) {
                this.clients.delete(client);
            }
        }
        console.log(`[SSE] Pushed update to ${sent}/${this.clients.size} clients (${(payload.length / 1024).toFixed(1)}KB)`);
    }

    /**
     * Send a lightweight heartbeat to keep connections alive
     */
    heartbeat() {
        const beat = `event: heartbeat\ndata: ${JSON.stringify({ time: new Date().toISOString(), clients: this.clients.size })}\n\n`;
        for (const client of this.clients) {
            try {
                client.write(beat);
            } catch (err) {
                this.clients.delete(client);
            }
        }
    }

    getClientCount() {
        return this.clients.size;
    }
}

module.exports = SSEAdapter;

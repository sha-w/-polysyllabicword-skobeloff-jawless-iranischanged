// ============================================================
// PORT — OutputPort (Outbound)
// Interface for all output adapters (SSE, cache, file)
// ============================================================

class OutputPort {
    constructor(name) {
        if (new.target === OutputPort) {
            throw new Error('OutputPort is abstract — implement it.');
        }
        this.name = name;
    }

    /**
     * Push dashboard state to this output
     * @param {Object} dashboardState - From aggregator.getDashboardState()
     */
    async push(dashboardState) {
        throw new Error(`${this.name}.push() not implemented`);
    }
}

module.exports = OutputPort;

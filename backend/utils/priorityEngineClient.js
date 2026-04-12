import apiClient from './apiClient.js';

const DEFAULT_URL = 'http://127.0.0.1:8000';

/**
 * Calls the FastAPI priority_engine (priority_service.py) /analyze-complaint endpoint.
 * Returns classification + prioritization, or null if the service is unreachable.
 */
export async function analyzeComplaint(payload) {
    const base = (process.env.PRIORITY_ENGINE_URL || DEFAULT_URL).replace(/\/$/, '');
    const url = `${base}/analyze-complaint`;
    try {
        const { data } = await apiClient.post(url, payload, { timeout: 60000 });
        return data;
    } catch (err) {
        console.error('[priorityEngineClient]', err.message);
        return null;
    }
}

export function mapStatusToEngine(status) {
    const map = {
        Pending: 'Open',
        'In Progress': 'On-the-Job',
        Resolved: 'Resolved'
    };
    return map[status] ?? 'Open';
}

export function mapEngineTierToPriority(finalTier) {
    const t = String(finalTier || '').toUpperCase();
    if (t === 'HIGH') return 'High';
    if (t === 'MEDIUM') return 'Medium';
    if (t === 'LOW') return 'Low';
    return 'Medium';
}

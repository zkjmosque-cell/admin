import { useEffect, useState } from "react";
import { getLogs } from "../services/logService";

const ActivityLog = () => {
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        fetchLogs();
    }, []);

    const fetchLogs = async () => {
        const data = await getLogs();
        setLogs(data);
    };

    return (
        <div className="p-6">
            <h2 className="text-xl font-bold mb-4">Activity Logs</h2>

            <div className="bg-white shadow rounded-lg p-4">
                {logs.map((log) => (
                    <div
                        key={log.id}
                        className="border-b py-2 text-sm flex justify-between"
                    >
                        <span>{log.message}</span>

                        {log.amount && (
                            <span className="text-green-600 font-semibold">
                Rs.{log.amount}
              </span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ActivityLog;
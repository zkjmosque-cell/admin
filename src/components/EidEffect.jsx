import { useEffect } from "react";
import confetti from "canvas-confetti";

export default function EidEffect() {

    useEffect(() => {

        const duration = 1 * 1000;
        const animationEnd = Date.now() + duration;

        const interval = setInterval(() => {

            if (Date.now() > animationEnd) {
                clearInterval(interval);
                return;
            }

            confetti({
                particleCount: 5,
                spread: 70,
                origin: { y: 0.6 }
            });

        }, 200);

    }, []);

    return (
        <div className="text-center mb-6">
            <h1 className="text-4xl font-bold text-green-700 animate-pulse">

            </h1>

            <p className="text-gray-600 mt-2">

            </p>
        </div>
    );
}
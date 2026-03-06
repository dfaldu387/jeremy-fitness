import { useState } from "react";
import { OPEN_AI_API_KEY } from "../../config";

interface ChatMessage {
    role: "system" | "user" | "assistant";
    content: string;
}

export const useAiChat = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendToAI = async (history: ChatMessage[], userInput: string) => {
        setLoading(true);
        setError(null);

        try {
            const res = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${OPEN_AI_API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: "gpt-4o-mini",
                    messages: [
                        {
                            role: "system",
                            content:
                                "You are a helpful AI health assistant. Only answer questions related to medical advice, fitness, nutrition, diet, exercise, and healthy lifestyle. If the user asks about anything unrelated, politely refuse and redirect them back to health-related topics.",
                        },
                        ...history,
                        { role: "user", content: userInput },
                    ],
                }),
            });

            const data = await res.json();

            if (data?.choices?.length > 0) {
                return data.choices[0].message.content;
            } else {
                throw new Error("No response from AI");
            }
        } catch (err: any) {
            setError(err?.message || "Something went wrong");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { sendToAI, loading, error };
};

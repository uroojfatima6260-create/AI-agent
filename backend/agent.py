from typing import List, Dict
from openai import OpenAI, APIConnectionError, APIError, APITimeoutError, NotFoundError
import backend.config as config


class AIAgent:
    def __init__(self, base_url: str = None, model: str = None):
        self.base_url = base_url or config.LM_STUDIO_BASE_URL
        self.model = model or config.LM_STUDIO_MODEL
        self.system_prompt = config.SYSTEM_PROMPT

        self.client = OpenAI(
            base_url=self.base_url,
            api_key="lm-studio",
            timeout=120.0,
        )

        self.history: List[Dict[str, str]] = []
        self._init_memory()

    def _init_memory(self):
        self.history = [
            {"role": "system", "content": self.system_prompt}
        ]

    def ask(self, message: str) -> str:
        clean_msg = message.strip() if message else ""
        if not clean_msg:
            return "Please provide a valid, non-empty message."

        self.history.append({"role": "user", "content": clean_msg})

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=self.history,
                temperature=0.7,
            )

            if not response.choices or not response.choices[0].message:
                return "The local AI model returned an empty response. Please check LM Studio."

            assistant_reply = response.choices[0].message.content or ""
            self.history.append({"role": "assistant", "content": assistant_reply})
            return assistant_reply

        except APIConnectionError:
            if self.history and self.history[-1]["role"] == "user":
                self.history.pop()

            return (
                "⚠️ Unable to connect to the local AI model.\n\n"
                "Please make sure:\n"
                f"1. LM Studio is open and running on your machine.\n"
                f"2. The Local Server is started ({self.base_url}).\n"
                "3. A model is loaded into memory in LM Studio."
            )

        except NotFoundError:
            if self.history and self.history[-1]["role"] == "user":
                self.history.pop()

            return (
                f"⚠️ Model '{self.model}' was not found in LM Studio.\n\n"
                "Please verify that the model is loaded in LM Studio, or update "
                "LM_STUDIO_MODEL in your .env file."
            )

        except APITimeoutError:
            if self.history and self.history[-1]["role"] == "user":
                self.history.pop()

            return "⚠️ Request timed out. The local model took too long to generate a response."

        except APIError as e:
            if self.history and self.history[-1]["role"] == "user":
                self.history.pop()

            return f"⚠️ LM Studio Error: {str(e.message if hasattr(e, 'message') else e)}"

        except Exception:
            if self.history and self.history[-1]["role"] == "user":
                self.history.pop()

            return "⚠️ An error occurred while communicating with the local model."

    def clear_memory(self):
        self._init_memory()

    def get_history(self) -> List[Dict[str, str]]:
        return [msg for msg in self.history if msg.get("role") != "system"]

from typing import Protocol


class Detector(Protocol):
    name: str
    version: str

    def load_model(self) -> None:
        ...

    def predict(self, image) -> dict:
        ...

    def run(self, image) -> dict:
        ...

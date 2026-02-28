from typing import Protocol


class Detector(Protocol):
    name: str
    version: str

    def run(self, image) -> dict:
        ...

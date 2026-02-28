import time
from collections import defaultdict, deque
from fastapi import HTTPException, Request
from .config import get_settings


class RateLimiter:
    def __init__(self) -> None:
        self.requests: dict[str, deque[float]] = defaultdict(deque)

    def enforce(self, request: Request) -> None:
        settings = get_settings()
        window = 60
        limit = settings.rate_limit_per_minute
        now = time.time()
        key = request.client.host if request.client else "unknown"
        bucket = self.requests[key]
        while bucket and now - bucket[0] > window:
            bucket.popleft()
        if len(bucket) >= limit:
            raise HTTPException(status_code=429, detail="Rate limit exceeded")
        bucket.append(now)


rate_limiter = RateLimiter()

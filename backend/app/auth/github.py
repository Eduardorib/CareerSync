from dataclasses import dataclass
from urllib.parse import urlencode

import httpx2

from app.core.config import Settings


class GitHubError(Exception):
    pass


@dataclass(frozen=True)
class GitHubUser:
    id: int
    login: str
    name: str | None


def authorize_url(
    settings: Settings, redirect_uri: str, state: str, challenge: str
) -> str:
    query = urlencode(
        {
            "client_id": settings.github_client_id,
            "redirect_uri": redirect_uri,
            "state": state,
            "code_challenge": challenge,
            "code_challenge_method": "S256",
            # Sem isso, o GitHub reaproveita a conta aberta no navegador e quem foi
            # recusado não consegue escolher outra.
            "prompt": "select_account",
        }
    )
    return f"https://github.com/login/oauth/authorize?{query}"


class GitHubClient:
    """Troca o código pelo usuário. O token do GitHub não é guardado."""

    def fetch_user(
        self, settings: Settings, code: str, verifier: str, redirect_uri: str
    ) -> GitHubUser:
        try:
            with httpx2.Client(timeout=10) as client:
                token = client.post(
                    "https://github.com/login/oauth/access_token",
                    headers={"Accept": "application/json"},
                    data={
                        "client_id": settings.github_client_id,
                        "client_secret": settings.github_client_secret,
                        "code": code,
                        "code_verifier": verifier,
                        "redirect_uri": redirect_uri,
                    },
                ).raise_for_status()
                access_token = token.json()["access_token"]
                data = (
                    client.get(
                        "https://api.github.com/user",
                        headers={"Authorization": f"Bearer {access_token}"},
                    )
                    .raise_for_status()
                    .json()
                )
                return GitHubUser(
                    id=data["id"], login=data["login"], name=data.get("name")
                )
        except (httpx2.HTTPError, KeyError, ValueError) as error:
            raise GitHubError from error


def get_github() -> GitHubClient:
    return GitHubClient()

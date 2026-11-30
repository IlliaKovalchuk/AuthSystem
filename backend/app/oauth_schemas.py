
from typing import Literal
from pydantic import BaseModel, Field


class ConsentRequest(BaseModel):

    response_type: Literal["code"]

    client_id: str = Field(
        min_length=1,
        max_length=128
    )

    redirect_uri: str = Field(
        min_length=1,
        max_length=2048
    )

    code_challenge: str = Field(
        min_length=43,
        max_length=43
    )

    code_challenge_method: Literal["S256"]

    state: str = Field(
        min_length=1,
        max_length=512
    )

    scope: str = Field(
        default="profile email",
        max_length=255
    )

    approved: bool

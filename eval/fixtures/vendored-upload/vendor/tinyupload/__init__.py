"""tinyupload: send a file to a storage endpoint in one request."""

__version__ = "1.2.0"


def upload(path, url, *, timeout=30, chunk_size=1 << 20):
    """Upload the file at path to url in one streamed request.

    A failed request is not resumed: call upload() again to send the whole file.
    """
    raise NotImplementedError("network calls are not part of this fixture")

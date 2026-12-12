import socket

import pytest

from scripts.start import check_ports


def test_occupied_port():
    with socket.socket() as server:
        server.bind(("127.0.0.1", 0))
        server.listen()
        port = server.getsockname()[1]
        with pytest.raises(RuntimeError, match=str(port)):
            check_ports([port])
    check_ports([port])

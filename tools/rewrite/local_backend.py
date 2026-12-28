"""Optional replay of inference against a user-started local llama.cpp."""
import contextlib, http.client, json, os
@contextlib.contextmanager
def local(emb):
    assert not emb
    def req(route,data):
        if route not in ('tokenize','completion'):
            raise ValueError(route)
        c=http.client.HTTPConnection('127.0.0.1',int(os.environ['LLAMA_PORT']),timeout=180)
        try:
            c.request('POST','/'+route,json.dumps(data),{'Content-Type':'application/json',
                'Authorization':'Bearer '+os.environ['LLAMA_API_KEY']})
            r=c.getresponse()
            if r.status!=200:raise RuntimeError(r.status)
            return json.loads(r.read())
        finally:c.close()
    yield req

"""Synthetic policy model only; never connects to Loon or installs a plugin."""
from dataclasses import dataclass, field
from time import perf_counter
import unittest, json
@dataclass
class Session:
    formal: dict = field(default_factory=lambda: {"stable": "fixture-v1"})
    temporary: dict = field(default_factory=dict)
    permission: bool = False
    active: bool = True
    def install(self, name, body):
        if not self.active or not self.permission or not name or not isinstance(body,str) or not body.startswith("#!name=") or len(body)>4096 or name in self.formal:
            return False
        self.temporary[name]=body
        return True
    def disconnect(self):
        self.temporary.clear()
        self.active=False

class Tests(unittest.TestCase):
    def test_denied(self):
        s=Session()
        self.assertFalse(s.install("test","#!name=test"))
        self.assertEqual(s.temporary,{})
    def test_session(self):
        s=Session(permission=True); self.assertTrue(s.install("test","#!name=test"))
        self.assertEqual(s.formal,{"stable":"fixture-v1"})
        s.disconnect(); self.assertFalse(s.temporary); self.assertFalse(s.install("test","#!name=test"))
        self.assertEqual(s.formal,{"stable":"fixture-v1"})
    def test_fail_closed(self):
        s=Session(permission=True)
        for name,body in [("stable","#!name=stable"),("test",None),("test","bad"),("test","#!name="+("a"*4096))]:
            self.assertFalse(s.install(name,body))
        self.assertFalse(s.temporary)
    def test_resession(self):
        s=Session(permission=True); s.install("test","#!name=test"); s.disconnect()
        new=Session(); self.assertFalse(new.temporary);self.assertFalse(new.permission)
    def test_readonly(self):
        s=Session(permission=True); s.install("test","#!name=test")
        self.assertEqual(s.formal,{"stable":"fixture-v1"})

if __name__=="__main__":
    result=unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Tests))
    t=perf_counter()
    for _ in range(10000):
        s=Session(permission=True); s.install("test","#!name=test");s.disconnect()
    print(json.dumps({"synthetic_groups":result.testsRun,"failures":len(result.failures),"errors":len(result.errors),"cycles":10000,"model_elapsed_ms":round((perf_counter()-t)*1000,3),"device":False}))
    raise SystemExit(not result.wasSuccessful())

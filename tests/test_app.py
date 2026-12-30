import json
from pathlib import Path
from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
state = lambda pg, key='orbite-v1': json.loads(pg.evaluate(f"localStorage.getItem('{key}')"))

def load(pg, data=None, key='orbite-v1', hash_=''):
    pg.goto('about:blank')
    pg.goto(URL + hash_)
    pg.evaluate('localStorage.clear(); sessionStorage.clear()')
    if data:
        pg.evaluate('([k, v]) => localStorage.setItem(k, v)', [key, json.dumps(data)])
    pg.reload()

with sync_playwright() as p:
    browser = p.chromium.launch()
    pg = browser.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))

    # Ancienne sauvegarde avec une planète terminée : lue et ajoutée une fois à la collection
    load(pg, {'dust': 500, 'owned': [0], 'projects': [
        {'id': 'p1', 'name': 'Général', 'type': 0, 'min': 300, 'seed': 1}]})
    assert pg.is_visible('#complete')
    pg.click('#restart')
    s = state(pg)
    assert len(s['coll']) == 1 and s['projects'][0]['min'] == 0

    # Déblocage et progression séparée par planète
    load(pg, {'dust': 100, 'owned': [0], 'projects': [
        {'id': 'p1', 'name': 'Général', 'type': 0, 'min': 40, 'seed': 1}]})
    pg.click('#seeds button:has-text("Glace")')
    s = state(pg)
    assert s['dust'] == 0 and s['projects'][0]['min'] == 0
    pg.click('#seeds button:has-text("Terre")')
    assert state(pg)['projects'][0]['min'] == 40

    # Mode dev : ajout de temps, données séparées
    load(pg, hash_='#dev')
    pg.click('[data-add="300"]')
    assert len(state(pg, 'orbite-v1-dev')['coll']) == 1
    assert pg.evaluate("localStorage.getItem('orbite-v1')") is None

    assert not errors, errors
    browser.close()
print('OK')

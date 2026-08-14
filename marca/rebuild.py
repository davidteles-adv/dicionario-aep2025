#!/usr/bin/env python3
"""Monta manual-mapa-da-pena.html a partir de _head.html + _body1.html + _body2.html,
embutindo as fontes em base64 (o CSP do Artifact bloqueia CDN de fontes)."""
import json, os, sys
BASE = os.path.dirname(os.path.abspath(__file__))
b64 = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE, 'fontes.json')))
head = open(os.path.join(BASE, '_head.html')).read()
for chave, token in [('fraunces','__FRAUNCES__'), ('instrument','__INSTRUMENT__'),
                     ('dmmono400','__DMMONO4__'), ('dmmono500','__DMMONO5__')]:
    head = head.replace(token, b64[chave])
doc = head + '\n' + open(os.path.join(BASE, '_body1.html')).read() + '\n' + open(os.path.join(BASE, '_body2.html')).read()
open(os.path.join(BASE, 'manual-mapa-da-pena.html'), 'w').write(doc)
print('manual montado:', len(doc), 'bytes')

# Il Corriere di Qui

Un piccolo giornale satirico di cronaca locale, aggiornato quando c'è qualcosa da dire.

## Language

**Articolo**:
Un testo satirico pubblicato dal giornale: i fatti sono inventati e nessuna persona reale è riconoscibile. Appartiene a una sola **Sezione** e porta una **Firma**.
_Avoid_: Post, notizia
Nel codice: `article`

**Sezione**:
La divisione tematica del giornale a cui appartiene un **Articolo**. Ogni Articolo ne ha esattamente una.
_Avoid_: Categoria
Nel codice: `section`

**Firma**:
Il nome di fantasia sotto cui esce un **Articolo**. Non indica la persona reale che lo ha scritto, e appartiene sempre alla **Redazione**.
_Avoid_: Autore
Nel codice: `byline`

**Redazione**:
L'elenco chiuso delle **Firme** del giornale, presentato in "Chi siamo".
_Avoid_: Team, staff
Nel codice: `newsroom`

**Città**:
Il luogo senza nome in cui sono ambientati gli **Articoli**.
Nel codice: `city`

**Inserzione**:
L'annuncio finto di un'attività inventata della **Città**. Non è un **Articolo** e non è pubblicità pagata.
Nel codice: `classified`

**Oroscopo**:
Il riquadro della home con un segno zodiacale e una previsione pescati a caso. Non è un **Articolo**.
Nel codice: `horoscope`

```mermaid
---
title: "SmartRead E/R diagram"
config:
  layout: elk
---
flowchart TB
    USER["User"]
    BOOK["Book"]
    LEDGER["LedgerEntry"]
    JOURNAL["JournalEntry"]
    SESSION["Session"]
    FACE["FaceSample"]
    TABOO["TabooWord"]
    INFO["StoreInfoFile"]
    EMB["EmbeddingVector"]

    USER --- u1(["<u>username</u>"]) & u2(["name"]) & u3(["passwordHash"]) & u4(["role"]) & u5(["balance"]) & u6(["warnings"]) & u7(["suspended"]) & u8(["demotedAt"])
    BOOK --- b1(["<u>id</u>"]) & b2(["title"]) & b3(["author"]) & b4(["category"]) & b5(["year"]) & b6(["price"]) & b7(["description"]) & b8(["cover"])
    LEDGER --- l1(["<u>at</u>"]) & l2(["type"]) & l3(["amount"])
    JOURNAL --- j1(["<u>id</u>"]) & j2(["at"]) & j3(["text"]) & j4(["question"])
    SESSION --- s1(["<u>token</u>"])
    FACE --- f1(["<u>frameNo</u>"]) & f2(["image"])
    TABOO --- t1(["<u>word</u>"])
    INFO --- i1(["<u>filename</u>"]) & i2(["content"])
    EMB --- e1(["<u>key</u>"]) & e2(["hash"]) & e3(["model"]) & e4(["vector"])

    USER --- VIEWS{"Views"} --- BOOK
    VIEWS --- v1(["at"])
    USER --- REVIEWS{"Reviews"} --- BOOK
    REVIEWS --- r1(["stars"]) & r2(["comment"]) & r3(["at"])
    USER --- SHELVES{"Shelves"} --- BOOK
    SHELVES --- h1(["status"])

    LEDGER --- RECORDS{"Records"} --> USER
    LEDGER --- FORBOOK{"ForBook"} --> BOOK
    JOURNAL --- WRITES{"Writes"} --> USER
    JOURNAL --- ABOUT{"About"} --> BOOK
    SESSION --- LOGGED{"LoggedInAs"} --> USER
    FACE --- ENROLLED{"EnrolledBy"} --> USER
    EMB --- PARA{"ParagraphOf"} --> INFO
    EMB --- VEC{"VectorOf"} --> BOOK

    classDef ent fill:#fff,stroke:#000,stroke-width:2px,color:#000
    classDef weak fill:#fff,stroke:#000,stroke-width:5px,color:#000
    classDef other fill:#fff,stroke:#000,stroke-width:1.5px,color:#000
    class USER,BOOK,JOURNAL,SESSION,TABOO,INFO,EMB ent
    class LEDGER,FACE,RECORDS,ENROLLED weak
    class u1,u2,u3,u4,u5,u6,u7,u8,b1,b2,b3,b4,b5,b6,b7,b8,l1,l2,l3,j1,j2,j3,j4,s1,f1,f2,t1,i1,i2,e1,e2,e3,e4,v1,r1,r2,r3,h1,VIEWS,REVIEWS,SHELVES,FORBOOK,WRITES,ABOUT,LOGGED,PARA,VEC other
```

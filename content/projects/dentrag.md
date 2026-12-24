---
title: "dentrag"
date: 2025-12-20T12:00:00+05:30
draft: false
weight: 4
sort: "local ai"
line: "notes on running a small language model on a laptop"
stack: "llama 3.2 3b, 4-bit quantization"
why: "Working notes on local models: what a model runner does, and how 4-bit quantization fits a model that needs 6.4 gb of memory into 2.0 gb."
arch:
  - ["weights", "3.2 billion numbers, 2 bytes each at fp16"]
  - ["blocks", "grouped in 32s, each with its own range"]
  - ["4-bit", "every weight snaps to its nearest bucket"]
  - ["runner", "loads the file and serves the model"]
repo: ""
setup: []
---

- [model runner and daemon basics](/notes/dentrag/model-runner-basics/)
- [quantization](/notes/dentrag/quantization/)

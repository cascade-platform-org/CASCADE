// GENERATED FILE — do not edit.
// Source: docs/project/user-manual.md · Regenerate: npm run docs:manual
// The parity test in lib/manual/user-manual.test.ts fails when this is stale.

import type { ManualDoc } from "@/lib/manual/types";

export const USER_MANUAL: ManualDoc = {
  "sections": [
    {
      "id": "setting-up-an-element",
      "n": 1,
      "title": "Setting up an element",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "Select a node or edge and fill in the Inspector — the panel on the right. An edge "
            },
            {
              "kind": "code",
              "text": "a → b"
            },
            {
              "kind": "text",
              "text": " means "
            },
            {
              "kind": "strong",
              "text": "a supplies b"
            },
            {
              "kind": "text",
              "text": ". Common attributes with nodes have the same meaning. To draw one, press "
            },
            {
              "kind": "code",
              "text": "E"
            },
            {
              "kind": "text",
              "text": " and drag from "
            },
            {
              "kind": "code",
              "text": "a"
            },
            {
              "kind": "text",
              "text": " to "
            },
            {
              "kind": "code",
              "text": "b"
            },
            {
              "kind": "text",
              "text": ", or click "
            },
            {
              "kind": "code",
              "text": "a"
            },
            {
              "kind": "text",
              "text": " and then "
            },
            {
              "kind": "code",
              "text": "b"
            },
            {
              "kind": "text",
              "text": ". Anywhere on a node's shape works, and the edge follows the nodes when you move them."
            }
          ]
        },
        {
          "type": "callout",
          "spans": [
            {
              "kind": "strong",
              "text": "Supply Capacity"
            },
            {
              "kind": "text",
              "text": " appears once the node carries a Category (or is a Source), "
            },
            {
              "kind": "strong",
              "text": "Category Dependency Profiles"
            },
            {
              "kind": "text",
              "text": "  appears once a Categorized node reaches it,  and "
            },
            {
              "kind": "strong",
              "text": "Canvas Membership"
            },
            {
              "kind": "text",
              "text": " once the project has a second Canvas."
            }
          ]
        },
        {
          "type": "sub",
          "title": "Identity",
          "blocks": [
            {
              "type": "table",
              "head": [
                "Field",
                "Meaning",
                "Consequence"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Label"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "The name shown on the canvas."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Rules can reference it."
                    },
                    {
                      "kind": "break"
                    },
                    {
                      "kind": "text",
                      "text": "Appears in the analysis."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Short label"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Up to 6 characters drawn inside the node, e.g. "
                    },
                    {
                      "kind": "code",
                      "text": "F20"
                    },
                    {
                      "kind": "text",
                      "text": "."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Replaces the category icons in the node. Display only."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Node Type"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Source / Infrastructure / Service / Personnel."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Rapid visual cues."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Categories"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "The services the node provide ("
                    },
                    {
                      "kind": "code",
                      "text": "e.g. water"
                    },
                    {
                      "kind": "text",
                      "text": ","
                    },
                    {
                      "kind": "code",
                      "text": "manager"
                    },
                    {
                      "kind": "text",
                      "text": ", …). To represent a resource flowing in a capacited infrastructure adopt "
                    },
                    {
                      "kind": "strong",
                      "text": "SourceToDemands"
                    },
                    {
                      "kind": "text",
                      "text": " Category. To represent logical interdependencies, adopt "
                    },
                    {
                      "kind": "strong",
                      "text": "Requisite"
                    },
                    {
                      "kind": "text",
                      "text": " Category."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Determines how the disservice propagates. See Section Propagation for details."
                    }
                  ]
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Functionality",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The element's current condition. A "
                },
                {
                  "kind": "strong",
                  "text": "Reset"
                },
                {
                  "kind": "text",
                  "text": " clears every field in this section."
                }
              ]
            },
            {
              "type": "table",
              "head": [
                "Field",
                "Meaning",
                "Consequence"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Functionality"
                    },
                    {
                      "kind": "text",
                      "text": " "
                    },
                    {
                      "kind": "code",
                      "text": "1–N"
                    }
                  ],
                  [
                    {
                      "kind": "code",
                      "text": "1"
                    },
                    {
                      "kind": "text",
                      "text": " worst, "
                    },
                    {
                      "kind": "code",
                      "text": "N"
                    },
                    {
                      "kind": "text",
                      "text": " fully operational."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Sets the colour on the canvas representing disservice. Edit it by hand to pose a what-if"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Functionality Time"
                    },
                    {
                      "kind": "text",
                      "text": " (hours)"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Hours left on a backup that is preserving the functionality."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "When above zero the node keeps its functionality but pulses with an amber ring on the canvas. The countdown moves only on a"
                    },
                    {
                      "kind": "strong",
                      "text": "Temporal Jump"
                    },
                    {
                      "kind": "text",
                      "text": " ; at zero the element drops to "
                    },
                    {
                      "kind": "code",
                      "text": "1"
                    },
                    {
                      "kind": "text",
                      "text": "."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Direct damage"
                    },
                    {
                      "kind": "text",
                      "text": " (physical breakage)"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "The element is broken requiring intervention."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Set by an "
                    },
                    {
                      "kind": "strong",
                      "text": "Hazard"
                    },
                    {
                      "kind": "text",
                      "text": ", or by hand. It draws a crack on the node and it is considered in the repair ranking"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Expected repair time"
                    },
                    {
                      "kind": "text",
                      "text": " (hours)"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "An estimated time for fixing."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Feeds the repair ranking's value-per-hour; it doesn't propagate."
                    }
                  ]
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Capacities",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "What the node can "
                },
                {
                  "kind": "strong",
                  "text": "produce"
                },
                {
                  "kind": "text",
                  "text": " and what it can "
                },
                {
                  "kind": "strong",
                  "text": "pass on"
                },
                {
                  "kind": "text",
                  "text": " — two different numbers, both read by the flow propagation (§2.2)."
                }
              ]
            },
            {
              "type": "table",
              "head": [
                "Field",
                "Meaning",
                "Consequence"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Supply Capacity"
                    },
                    {
                      "kind": "text",
                      "text": " "
                    },
                    {
                      "kind": "code",
                      "text": "{category: amount}"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "The amount of demand the node can supply to the same-category nodes. Makes the node a source of that category."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Scaled by its current functionality. See Section Propagation for details."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Throughput Capacity"
                    },
                    {
                      "kind": "text",
                      "text": " (per category)"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "How much can pass "
                    },
                    {
                      "kind": "strong",
                      "text": "through"
                    },
                    {
                      "kind": "text",
                      "text": " the node on its way elsewhere. Shown for "
                    },
                    {
                      "kind": "code",
                      "text": "SourceToDemands"
                    },
                    {
                      "kind": "text",
                      "text": " categories only."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Scaled by its current functionality, exactly like an edge. Left empty it defaults to the largest supply declared for that category — finite, so a degraded node still throttles."
                    }
                  ]
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Socioeconomic Values",
          "blocks": [
            {
              "type": "table",
              "head": [
                "Field",
                "Meaning",
                "Consequence"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Importance"
                    },
                    {
                      "kind": "text",
                      "text": " "
                    },
                    {
                      "kind": "code",
                      "text": "0–1"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "How much this node counts. Defaults to"
                    },
                    {
                      "kind": "strong",
                      "text": "0.5"
                    },
                    {
                      "kind": "text",
                      "text": "."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "No effect on propagation. It sets the size the node is drawn at, can weight the analysis results."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Cost of disservice / day"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Money lost per day while degraded."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Can weight the analysis results."
                    }
                  ]
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Category Dependency Profiles",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Appears as one block per Category reaching the node."
                }
              ]
            },
            {
              "type": "table",
              "head": [
                "Field",
                "Meaning",
                "Consequence"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Dependency level"
                    },
                    {
                      "kind": "text",
                      "text": " "
                    },
                    {
                      "kind": "code",
                      "text": "1–N"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "How hard a parent-node disservice affects the node."
                    }
                  ],
                  [
                    {
                      "kind": "code",
                      "text": "N"
                    },
                    {
                      "kind": "text",
                      "text": " (the default) represents the maximum dependency. "
                    },
                    {
                      "kind": "code",
                      "text": "1"
                    },
                    {
                      "kind": "text",
                      "text": " means this category can never degrade the node."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Has backup"
                    },
                    {
                      "kind": "text",
                      "text": " + "
                    },
                    {
                      "kind": "strong",
                      "text": "Backup duration (hours)"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "The node holds its current functionality (instead of degrading), and starts a countdown."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "The drop can be triggered via a "
                    },
                    {
                      "kind": "strong",
                      "text": "Temporal Jump"
                    },
                    {
                      "kind": "text",
                      "text": ". On expiry the node goes straight to critical."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Demand"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "The quantity, per-category, the node requires and consumes in the flow propagation."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Only nodes with"
                    },
                    {
                      "kind": "code",
                      "text": "demand > 0"
                    },
                    {
                      "kind": "text",
                      "text": " are considered in the flow allocation."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Priority"
                    },
                    {
                      "kind": "text",
                      "text": " "
                    },
                    {
                      "kind": "code",
                      "text": "1–10"
                    },
                    {
                      "kind": "text",
                      "text": " (default 5)"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Who gets served first when supply is insufficient."
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Only used by"
                    },
                    {
                      "kind": "code",
                      "text": "SourceToDemands"
                    },
                    {
                      "kind": "text",
                      "text": " categories. Equal priorities share the shortage; a higher priority takes its full demand before lower ones get anything."
                    }
                  ]
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Vulnerability Levels",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "One entry per Event, on nodes and on edges. It sets how the Event affects the element."
                }
              ]
            },
            {
              "type": "table",
              "head": [
                "Vulnerability",
                "At N=3"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "text",
                      "text": "absent or 0"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "untouched by that Event"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "1"
                    }
                  ],
                  [
                    {
                      "kind": "code",
                      "text": "operational_warning"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "2"
                    }
                  ],
                  [
                    {
                      "kind": "code",
                      "text": "critical"
                    }
                  ]
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Hazard Events can also activate the element's "
                },
                {
                  "kind": "strong",
                  "text": "Direct damage"
                },
                {
                  "kind": "text",
                  "text": "."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Rules",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The rules targetting this element which customize the propagation. See Section Rules for details."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Properties",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Free key/value attributes carried with the element — a population, an asset code, a pressure. Numeric ones become weighting options for the Operativity Score, and Rules can read them. The engine ignores the rest."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Canvas Membership",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Shown once the project has a second Canvas: pick a "
                },
                {
                  "kind": "strong",
                  "text": "Target canvas"
                },
                {
                  "kind": "text",
                  "text": ", then "
                },
                {
                  "kind": "strong",
                  "text": "Copy"
                },
                {
                  "kind": "text",
                  "text": "  or "
                },
                {
                  "kind": "strong",
                  "text": "Move"
                },
                {
                  "kind": "text",
                  "text": " to another Canvas. The same element can be shown on two Canvases through the "
                },
                {
                  "kind": "strong",
                  "text": "Copy"
                },
                {
                  "kind": "text",
                  "text": " button."
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "propagation",
      "n": 2,
      "title": "Propagation",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "A Propagation asks one question: given what is damaged now, what else stops working? It runs on the server, in rounds, until no element worsens further."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "Each round, each element: "
            },
            {
              "kind": "strong",
              "text": "propose → guard → commit"
            },
            {
              "kind": "text",
              "text": "."
            }
          ]
        },
        {
          "type": "table",
          "head": [
            "Phase",
            "What happens",
            "Steered by"
          ],
          "rows": [
            [
              [
                {
                  "kind": "strong",
                  "text": "Propose"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "Two passes compute a candidate Functionality; the worse of the two is kept."
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "Categories, edges, Supply Capacity, Demand"
                }
              ]
            ],
            [
              [
                {
                  "kind": "strong",
                  "text": "Guard"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "The candidate is attenuated, deferred, or overridden."
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "Dependency level, Has backup, Specific rules"
                }
              ]
            ],
            [
              [
                {
                  "kind": "strong",
                  "text": "Commit"
                }
              ],
              [
                {
                  "kind": "code",
                  "text": "worst_of(current, candidate)"
                },
                {
                  "kind": "text",
                  "text": " — a run only degrades, never repairs."
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "—"
                }
              ]
            ]
          ]
        },
        {
          "type": "sub",
          "title": "2.1 Propose — the Requisite pass",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Runs for "
                },
                {
                  "kind": "strong",
                  "text": "every"
                },
                {
                  "kind": "text",
                  "text": " element, every round, whatever Category Types are involved. It answers \"is what I need still there?\" without counting quantities."
                }
              ]
            },
            {
              "type": "list",
              "ordered": true,
              "items": [
                [
                  {
                    "kind": "text",
                    "text": "Each incoming edge "
                  },
                  {
                    "kind": "code",
                    "text": "u → v"
                  },
                  {
                    "kind": "text",
                    "text": " delivers "
                  },
                  {
                    "kind": "code",
                    "text": "worst_of(u functionality, edge functionality)"
                  },
                  {
                    "kind": "text",
                    "text": "."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "Deliveries are grouped by the category of the parent that sent them."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Within a category: `best_of`"
                  },
                  {
                    "kind": "text",
                    "text": " — suppliers of the same service are alternatives, one healthy supplier is enough."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Across categories: `worst_of`"
                  },
                  {
                    "kind": "text",
                    "text": " — different services are all required."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "So a node fed by two power stations survives losing one; a node fed by power "
                },
                {
                  "kind": "em",
                  "text": "and"
                },
                {
                  "kind": "text",
                  "text": " water follows whichever of the two is worse."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "2.2 Propose — the flow pass",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Runs "
                },
                {
                  "kind": "strong",
                  "text": "in addition"
                },
                {
                  "kind": "text",
                  "text": " for elements with "
                },
                {
                  "kind": "code",
                  "text": "Demand > 0"
                },
                {
                  "kind": "text",
                  "text": " in a "
                },
                {
                  "kind": "code",
                  "text": "SourceToDemands"
                },
                {
                  "kind": "text",
                  "text": " category. It answers \"how much actually arrives?\"."
                }
              ]
            },
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "text",
                    "text": "Supply is allocated from every source of that category through the graph at once, limited by each source's "
                  },
                  {
                    "kind": "strong",
                    "text": "Supply Capacity"
                  },
                  {
                    "kind": "text",
                    "text": " and by the "
                  },
                  {
                    "kind": "strong",
                    "text": "Throughput Capacity"
                  },
                  {
                    "kind": "text",
                    "text": " of every node and edge it passes through."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "A degraded element passes less: the top level passes 100 %, the bottom level 0 %, and each level in between "
                  },
                  {
                    "kind": "code",
                    "text": "(functionality − 0.5) / N"
                  },
                  {
                    "kind": "text",
                    "text": " of its capacity."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "When supply is short, "
                  },
                  {
                    "kind": "strong",
                    "text": "Priority"
                  },
                  {
                    "kind": "text",
                    "text": " decides who is served first. Equal priorities share the shortfall fairly; a higher priority is served in full before lower ones get anything."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "The served ratio becomes a level: "
                  },
                  {
                    "kind": "code",
                    "text": "max(1, ⌈delivered / demand × N⌉)"
                  },
                  {
                    "kind": "text",
                    "text": ". Fully served → "
                  },
                  {
                    "kind": "code",
                    "text": "N"
                  },
                  {
                    "kind": "text",
                    "text": "; nothing delivered → "
                  },
                  {
                    "kind": "code",
                    "text": "1"
                  },
                  {
                    "kind": "text",
                    "text": "."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "An element with no Demand is untouched by this pass. An element with both passes active takes the worse of the two."
                }
              ]
            },
            {
              "type": "table",
              "head": [
                "Category Type",
                "Question it answers",
                "Reads"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Requisite"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Is the service present?"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "edges, parent Functionality"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "SourceToDemands"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Is there enough of it?"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Supply Capacity, Throughput Capacity, Demand, Priority"
                    }
                  ]
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "code",
                  "text": "SourceToDemands"
                },
                {
                  "kind": "text",
                  "text": " elements are subject to the Requisite pass as well — quantity does not replace presence."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "2.3 Guard — in this fixed order",
          "blocks": [
            {
              "type": "list",
              "ordered": true,
              "items": [
                [
                  {
                    "kind": "strong",
                    "text": "Dependency level."
                  },
                  {
                    "kind": "text",
                    "text": " "
                  },
                  {
                    "kind": "code",
                    "text": "candidate + (N − dependency level)"
                  },
                  {
                    "kind": "text",
                    "text": ", never above the element's current level. "
                  },
                  {
                    "kind": "code",
                    "text": "N"
                  },
                  {
                    "kind": "text",
                    "text": " passes the drop whole, "
                  },
                  {
                    "kind": "code",
                    "text": "1"
                  },
                  {
                    "kind": "text",
                    "text": " cancels it, intermediate values soften it by that many levels."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Has backup"
                  },
                  {
                    "kind": "text",
                    "text": ", per category. A proposed drop coming from a backed category is not applied: its duration is written to "
                  },
                  {
                    "kind": "strong",
                    "text": "Functionality Time"
                  },
                  {
                    "kind": "text",
                    "text": " and the drop waits for a "
                  },
                  {
                    "kind": "strong",
                    "text": "Temporal Jump"
                  },
                  {
                    "kind": "text",
                    "text": ". A drop coming from an "
                  },
                  {
                    "kind": "em",
                    "text": "unbacked"
                  },
                  {
                    "kind": "text",
                    "text": " category still commits this round — a reserve for water does not keep the power on. With several backups running, the shortest countdown wins, and an existing countdown is only ever shortened."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Specific rules"
                  },
                  {
                    "kind": "text",
                    "text": " — highest priority. A firing rule replaces the result and overrides both the attenuation and the backup deferral; a rule-forced critical goes critical now, and the pending countdown is cleared."
                  }
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "2.4 Commit and convergence",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The element takes "
                },
                {
                  "kind": "code",
                  "text": "worst_of(current, result)"
                },
                {
                  "kind": "text",
                  "text": ". Within one run Functionality only falls — nothing recovers, which is what makes the rounds terminate. Rounds repeat until no element worsens."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "On a large model the engine may stop early and return "
                },
                {
                  "kind": "code",
                  "text": "convergence not reached"
                },
                {
                  "kind": "text",
                  "text": " as a warning. The partial result is merged like any other: it can be read, undone, and saved to the Scorecard."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "2.5 Causality",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Every degraded element records a "
                },
                {
                  "kind": "strong",
                  "text": "responsibility share"
                },
                {
                  "kind": "text",
                  "text": " — who caused this, and in what proportion — taken from the mechanism that produced its final level. The Inspector states it in words, and the repair ranking is computed from it."
                }
              ]
            },
            {
              "type": "table",
              "head": [
                "Mechanism",
                "Blame goes to"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "text",
                      "text": "Requisite pass"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "the failed upstream elements, split evenly"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "Flow pass"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "the degraded same-category elements feeding it"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "Event"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "the Event"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "Specific rule"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "the elements the rule names, split evenly"
                    }
                  ]
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "2.6 Scope",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "em",
                  "text": "Local"
                },
                {
                  "kind": "text",
                  "text": " propagates the active Canvas only and ignores edges leaving it; "
                },
                {
                  "kind": "em",
                  "text": "Global"
                },
                {
                  "kind": "text",
                  "text": " propagates every Canvas and follows them. "
                },
                {
                  "kind": "strong",
                  "text": "An inter-canvas cascade appears only under Global."
                },
                {
                  "kind": "text",
                  "text": " The scope selector sits in front of Propagate, Simulate and Analyse, and sets the scope of all three."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The "
                },
                {
                  "kind": "strong",
                  "text": "All"
                },
                {
                  "kind": "text",
                  "text": " tab shows every Canvas together. Its layout is set in the Inspector ("
                },
                {
                  "kind": "em",
                  "text": "View mode"
                },
                {
                  "kind": "text",
                  "text": ", or right-click "
                },
                {
                  "kind": "strong",
                  "text": "All"
                },
                {
                  "kind": "text",
                  "text": "): "
                },
                {
                  "kind": "em",
                  "text": "Merged"
                },
                {
                  "kind": "text",
                  "text": " puts every Canvas on one editable surface; "
                },
                {
                  "kind": "em",
                  "text": "Grouped"
                },
                {
                  "kind": "text",
                  "text": " draws each in its own region, read-only. To read a large model, use "
                },
                {
                  "kind": "em",
                  "text": "Grouped"
                },
                {
                  "kind": "text",
                  "text": ":"
                }
              ]
            },
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "text",
                    "text": "collapse a Canvas (− beside its name, or "
                  },
                  {
                    "kind": "em",
                    "text": "Collapse all"
                  },
                  {
                    "kind": "text",
                    "text": " top left): it becomes one box with the Operativity of its nodes and how many it holds, and the edges into it merge into one, drawn at their worst level and marked ×k; expand it again with +;"
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "drag a region or a box to put related Canvases side by side; "
                  },
                  {
                    "kind": "em",
                    "text": "Re-arrange"
                  },
                  {
                    "kind": "text",
                    "text": " puts them back in a row."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Both last while the app is open, across tabs, and are cleared when you reload or open another project; neither is saved in the file, and propagation is unchanged. Every view zooms out to 5 % (a map-backed Canvas stops earlier), and the "
                },
                {
                  "kind": "strong",
                  "text": "Map"
                },
                {
                  "kind": "text",
                  "text": " button bottom left opens an overview of the whole network: drag or scroll in it to move, − to fold it again."
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "rules",
      "n": 3,
      "title": "Rules",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "Rules cover what the graph alone cannot express. The grammar reference is the "
            },
            {
              "kind": "link",
              "text": "Rules Manual",
              "href": "cascade:rules-manual"
            },
            {
              "kind": "text",
              "text": " window in the app; this is about when and why."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "Write them in the "
            },
            {
              "kind": "strong",
              "text": "Active Rules"
            },
            {
              "kind": "text",
              "text": " window — the Inspector's "
            },
            {
              "kind": "em",
              "text": "Add rule"
            },
            {
              "kind": "text",
              "text": " opens it, and so does the Rules counter in the status bar. It suggests names, operators and levels as you type, and aims at whatever element is selected. The dropdown in its header picks which canvas's rules you are looking at, starting on the one you are on; "
            },
            {
              "kind": "em",
              "text": "All canvases"
            },
            {
              "kind": "text",
              "text": " shows every rule in the project."
            }
          ]
        },
        {
          "type": "sub",
          "title": "3.1 When you need one",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Without any rule the engine already assumes (§2):"
                }
              ]
            },
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "text",
                    "text": "several suppliers of the "
                  },
                  {
                    "kind": "strong",
                    "text": "same"
                  },
                  {
                    "kind": "text",
                    "text": " category → "
                  },
                  {
                    "kind": "strong",
                    "text": "best of"
                  },
                  {
                    "kind": "text",
                    "text": " them;"
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "several "
                  },
                  {
                    "kind": "strong",
                    "text": "different"
                  },
                  {
                    "kind": "text",
                    "text": " categories → "
                  },
                  {
                    "kind": "strong",
                    "text": "worst of"
                  },
                  {
                    "kind": "text",
                    "text": " them;"
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "partial tolerance is "
                  },
                  {
                    "kind": "code",
                    "text": "Dependency level"
                  },
                  {
                    "kind": "text",
                    "text": ", not a rule;"
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "a delayed failure is "
                  },
                  {
                    "kind": "code",
                    "text": "Has backup"
                  },
                  {
                    "kind": "text",
                    "text": ", not a rule."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Write a rule when the real system contradicts one of those. Many rules usually means the model wants a different Category Type or an extra element instead."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "3.2 The three kinds",
          "blocks": [
            {
              "type": "table",
              "head": [
                "Kind",
                "Shape",
                "What it changes"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Intracategorical"
                    }
                  ],
                  [
                    {
                      "kind": "code",
                      "text": "op(a, b, …) propagates to target"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "how the target combines suppliers "
                    },
                    {
                      "kind": "strong",
                      "text": "within one"
                    },
                    {
                      "kind": "text",
                      "text": " category"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Intercategorical"
                    }
                  ],
                  [
                    {
                      "kind": "code",
                      "text": "op(cat1, cat2, …) propagates to target"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "how the target combines its "
                    },
                    {
                      "kind": "strong",
                      "text": "different"
                    },
                    {
                      "kind": "text",
                      "text": " categories"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "strong",
                      "text": "Specific"
                    }
                  ],
                  [
                    {
                      "kind": "code",
                      "text": "if <condition> then <target> is <level>"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "forces an outcome when a named situation holds"
                    }
                  ]
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The kind is inferred: starting with "
                },
                {
                  "kind": "code",
                  "text": "if"
                },
                {
                  "kind": "text",
                  "text": " makes it Specific; otherwise naming a "
                },
                {
                  "kind": "strong",
                  "text": "category"
                },
                {
                  "kind": "text",
                  "text": " in the arguments makes it Intercategorical, else Intracategorical. The target takes no category suffix."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Operators: "
                },
                {
                  "kind": "code",
                  "text": "worst_of"
                },
                {
                  "kind": "text",
                  "text": ", "
                },
                {
                  "kind": "code",
                  "text": "best_of"
                },
                {
                  "kind": "text",
                  "text": ", "
                },
                {
                  "kind": "code",
                  "text": "average_of"
                },
                {
                  "kind": "text",
                  "text": ", "
                },
                {
                  "kind": "code",
                  "text": "median_of"
                },
                {
                  "kind": "text",
                  "text": ", "
                },
                {
                  "kind": "code",
                  "text": "majority_of"
                },
                {
                  "kind": "text",
                  "text": "."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Offsets."
                },
                {
                  "kind": "text",
                  "text": " Any term of a propagation rule — a category, an element or a whole function — can carry one offset: "
                },
                {
                  "kind": "code",
                  "text": "+k"
                },
                {
                  "kind": "text",
                  "text": " absorbs k levels, "
                },
                {
                  "kind": "code",
                  "text": "-k"
                },
                {
                  "kind": "text",
                  "text": " worsens a degraded level by k. Results stay between 1 and N, and a nominal term stays nominal under "
                },
                {
                  "kind": "code",
                  "text": "-k"
                },
                {
                  "kind": "text",
                  "text": ", so an offset never starts a failure. Offsets apply after the Dependency level. A rule with an offset is evaluated over category levels, like a nested rule: an element named in it stands for its category, and categories it does not name are left out (ADR-0025)."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Conditions take "
                },
                {
                  "kind": "code",
                  "text": "and"
                },
                {
                  "kind": "text",
                  "text": " / "
                },
                {
                  "kind": "code",
                  "text": "or"
                },
                {
                  "kind": "text",
                  "text": " / "
                },
                {
                  "kind": "code",
                  "text": "not"
                },
                {
                  "kind": "text",
                  "text": ", parentheses, any attribute after a dot (default "
                },
                {
                  "kind": "code",
                  "text": "functionality"
                },
                {
                  "kind": "text",
                  "text": "), and "
                },
                {
                  "kind": "code",
                  "text": "< <= > >= = ≠"
                },
                {
                  "kind": "text",
                  "text": "."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "3.3 Examples",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Degrade gradually instead of all-or-nothing."
                },
                {
                  "kind": "text",
                  "text": " A city has three road approaches. The default keeps it fully connected while any one is open; real traffic congests as routes close:"
                }
              ]
            },
            {
              "type": "code",
              "text": "average_of(Udine Access, Aquileia Access, Cividale Access)\n  propagates to Palmanova transport"
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "One route "
                },
                {
                  "kind": "code",
                  "text": "critical"
                },
                {
                  "kind": "text",
                  "text": ", two "
                },
                {
                  "kind": "code",
                  "text": "operational"
                },
                {
                  "kind": "text",
                  "text": " → "
                },
                {
                  "kind": "code",
                  "text": "⌊(1+3+3)/3⌋ = 2"
                },
                {
                  "kind": "text",
                  "text": "."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Let one service cover for another."
                },
                {
                  "kind": "text",
                  "text": " A town copes with losing power "
                },
                {
                  "kind": "em",
                  "text": "or"
                },
                {
                  "kind": "text",
                  "text": " water while the roads are open; it fails only when transport is impaired "
                },
                {
                  "kind": "strong",
                  "text": "and"
                },
                {
                  "kind": "text",
                  "text": " one utility is too:"
                }
              ]
            },
            {
              "type": "code",
              "text": "worst_of(\n  best_of(Jalmicco electric, Jalmicco transport),\n  best_of(Jalmicco water,    Jalmicco transport)\n) propagates to Jalmicco"
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Absorb one failure, pass two."
                },
                {
                  "kind": "text",
                  "text": " A function copes with one degraded input, losing a level less than the input lost, but two degraded inputs together pass in full:"
                }
              ]
            },
            {
              "type": "code",
              "text": "worst_of(\n  worst_of(a, b, c) + 1,\n  worst_of(best_of(a, b), best_of(a, c), best_of(b, c))\n) propagates to f"
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The first line is the worst input softened by a level; the second is the second-worst input. With "
                },
                {
                  "kind": "code",
                  "text": "a = 2"
                },
                {
                  "kind": "text",
                  "text": " alone degraded, "
                },
                {
                  "kind": "code",
                  "text": "f = 3"
                },
                {
                  "kind": "text",
                  "text": "; with "
                },
                {
                  "kind": "code",
                  "text": "a = 2"
                },
                {
                  "kind": "text",
                  "text": " and "
                },
                {
                  "kind": "code",
                  "text": "b = 2"
                },
                {
                  "kind": "text",
                  "text": ", "
                },
                {
                  "kind": "code",
                  "text": "f = 2"
                },
                {
                  "kind": "text",
                  "text": ". Adding "
                },
                {
                  "kind": "code",
                  "text": "best_of(a, b, c) - 1"
                },
                {
                  "kind": "text",
                  "text": " as a third line makes three coinciding drops cost one level more."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Hold an element up under a standing agreement."
                },
                {
                  "kind": "text",
                  "text": " A water source depends on power, but a protocol between the two operators keeps it running while both are functioning:"
                }
              ]
            },
            {
              "type": "code",
              "text": "if water Operator.protocol_active is True\nand water Operator is operational\nand electric Operator is operational\nthen Fauglis water Source is operational"
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The first condition reads a custom attribute added under "
                },
                {
                  "kind": "strong",
                  "text": "Properties"
                },
                {
                  "kind": "text",
                  "text": "; the others read live Functionality. When either operator degrades the rule stops firing and normal propagation takes over."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "3.4 What bites people",
          "blocks": [
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "text",
                    "text": "A rule that would "
                  },
                  {
                    "kind": "strong",
                    "text": "improve"
                  },
                  {
                    "kind": "text",
                    "text": " an element does nothing: the commit is "
                  },
                  {
                    "kind": "code",
                    "text": "worst_of"
                  },
                  {
                    "kind": "text",
                    "text": " (§2.4)."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "In an intracategorical rule the listed elements only "
                  },
                  {
                    "kind": "strong",
                    "text": "select the category"
                  },
                  {
                    "kind": "text",
                    "text": " — the operator then governs "
                  },
                  {
                    "kind": "em",
                    "text": "all"
                  },
                  {
                    "kind": "text",
                    "text": " of the target's suppliers in it. Name the category directly to be unambiguous: "
                  },
                  {
                    "kind": "code",
                    "text": "worst_of(water) propagates to tank"
                  },
                  {
                    "kind": "text",
                    "text": "."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "A misspelt level label or an unknown element name makes the rule "
                  },
                  {
                    "kind": "strong",
                    "text": "ignored with a warning"
                  },
                  {
                    "kind": "text",
                    "text": ", not an error. Read the warnings after a Propagation."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "Write an offset with a space before the sign ("
                  },
                  {
                    "kind": "code",
                    "text": "pump + 1"
                  },
                  {
                    "kind": "text",
                    "text": "). "
                  },
                  {
                    "kind": "code",
                    "text": "pump+1"
                  },
                  {
                    "kind": "text",
                    "text": " works too, unless an element is literally named "
                  },
                  {
                    "kind": "code",
                    "text": "pump+1"
                  },
                  {
                    "kind": "text",
                    "text": ": an existing name always wins."
                  }
                ]
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "running-a-scenario",
      "n": 4,
      "title": "Running a scenario",
      "blocks": [
        {
          "type": "list",
          "ordered": true,
          "items": [
            [
              {
                "kind": "strong",
                "text": "Define the Event"
              },
              {
                "kind": "text",
                "text": " in Config → Events, as a "
              },
              {
                "kind": "strong",
                "text": "Hazard"
              },
              {
                "kind": "text",
                "text": " (physical damage, needs repair), a "
              },
              {
                "kind": "strong",
                "text": "Disservice"
              },
              {
                "kind": "text",
                "text": " (no damage, clears with its cause) or a "
              },
              {
                "kind": "strong",
                "text": "Restorative"
              },
              {
                "kind": "text",
                "text": " Event (green: a repair or a recovery). Set "
              },
              {
                "kind": "code",
                "text": "Vulnerability levels"
              },
              {
                "kind": "text",
                "text": " on the elements a Hazard or Disservice reaches; a Restorative Event has none and acts only through its operations, and an element it brings back to full Functionality loses its cause. "
              },
              {
                "kind": "strong",
                "text": "Attribute operations"
              },
              {
                "kind": "text",
                "text": " let an Event change a value relative to what it is — halve a supply, add 5 to a demand, cap a capacity — on one element or on every element a filter selects (kind, canvas, node type, category, part of the label, then tick the matches). "
              },
              {
                "kind": "em",
                "text": "× of"
              },
              {
                "kind": "text",
                "text": " multiplies the value by what the same element holds in another field just before, for a rule on a remembered value: \"in June, pay half the balance saved in January\". "
              },
              {
                "kind": "em",
                "text": "× Parameter"
              },
              {
                "kind": "text",
                "text": " multiplies it by a named number a Temporal Simulation declares (§9.1), and "
              },
              {
                "kind": "em",
                "text": "× Series"
              },
              {
                "kind": "text",
                "text": " by project data at the period being run. Give the Event a "
              },
              {
                "kind": "strong",
                "text": "Parameter default"
              },
              {
                "kind": "text",
                "text": " for each Parameter it reads, used when you fire it yourself; inside a Temporal Simulation run the Simulation's value wins, and an operation that reads a Series applies only there. An operation that cannot apply to an element (arithmetic on a value the element does not have, or a result out of range) is skipped for that element and reported when the Event fires; Save refuses an operation that is not filled in."
              }
            ],
            [
              {
                "kind": "strong",
                "text": "Pick the scope"
              },
              {
                "kind": "text",
                "text": " — "
              },
              {
                "kind": "em",
                "text": "Local"
              },
              {
                "kind": "text",
                "text": " or "
              },
              {
                "kind": "em",
                "text": "Global"
              },
              {
                "kind": "text",
                "text": " (§2.6)."
              }
            ],
            [
              {
                "kind": "strong",
                "text": "Apply"
              },
              {
                "kind": "text",
                "text": " the Event. Several can be stacked before propagating."
              }
            ],
            [
              {
                "kind": "strong",
                "text": "Propagate."
              },
              {
                "kind": "text",
                "text": " To watch the cascade instead of only its end, turn on the clapperboard switch beside Propagate first (it stays on in this browser): when the run degrades anything, a bar over the canvas plays it round by round, fading everything except what is about to change. In each round the flow leaves the Sources as its category's icon in the colour of its layer, bigger where an edge carries more, and a consumer the flow leaves short changes as the icons reach it; then the round's other changes follow one by one, each changing when the pulse from its cause arrives along the edge. Drag the slider or click a round's number to jump; "
              },
              {
                "kind": "strong",
                "text": "Done"
              },
              {
                "kind": "text",
                "text": " closes the bar on the result, which the canvas already holds. Editing the model also closes it."
              }
            ],
            [
              {
                "kind": "strong",
                "text": "Advance time"
              },
              {
                "kind": "text",
                "text": " if anything is on backup: "
              },
              {
                "kind": "strong",
                "text": "Temporal Jump"
              },
              {
                "kind": "text",
                "text": " moves the clock by hand, "
              },
              {
                "kind": "em",
                "text": "Auto-advance"
              },
              {
                "kind": "text",
                "text": " jumps to the next expiry and re-propagates until nothing is left holding."
              }
            ]
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "strong",
              "text": "Reset"
            },
            {
              "kind": "text",
              "text": " ends the scenario and hands back a working network: every element goes to full Functionality, with no countdown and no damage, whatever put it there. It also reverts what Events and Propagations wrote beyond Functionality — an attribute set by a rule, for instance — ends any temporal-jump run, and clears the Analysis Heatmap, whose colours describe a scenario that no longer exists."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "Model edits are yours and survive: a renamed element, a moved node, a corrected capacity. One consequence worth knowing: an element deliberately authored below full Functionality as its "
            },
            {
              "kind": "em",
              "text": "normal"
            },
            {
              "kind": "text",
              "text": " state is raised to full as well. Reset guarantees a working network rather than reconstructing a past one."
            }
          ]
        }
      ]
    },
    {
      "id": "testing-an-intervention",
      "n": 5,
      "title": "Testing an intervention",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "An intervention is a model edit, re-run and compared against a Scorecard entry saved from the baseline. Save before, edit, propagate, save after."
            }
          ]
        },
        {
          "type": "table",
          "head": [
            "Intervention",
            "Set"
          ],
          "rows": [
            [
              [
                {
                  "kind": "text",
                  "text": "Physical hardening"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "remove that element's "
                },
                {
                  "kind": "code",
                  "text": "Vulnerability levels"
                },
                {
                  "kind": "text",
                  "text": " entry"
                }
              ]
            ],
            [
              [
                {
                  "kind": "text",
                  "text": "Preparedness protocol"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "a Specific rule"
                }
              ]
            ],
            [
              [
                {
                  "kind": "text",
                  "text": "Load-shedding agreement"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "raise "
                },
                {
                  "kind": "code",
                  "text": "Priority"
                },
                {
                  "kind": "text",
                  "text": " on the protected consumer"
                }
              ]
            ],
            [
              [
                {
                  "kind": "text",
                  "text": "New backup"
                }
              ],
              [
                {
                  "kind": "code",
                  "text": "Has backup"
                },
                {
                  "kind": "text",
                  "text": " + "
                },
                {
                  "kind": "code",
                  "text": "Backup duration"
                }
              ]
            ],
            [
              [
                {
                  "kind": "text",
                  "text": "More headroom"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "raise "
                },
                {
                  "kind": "code",
                  "text": "Supply Capacity"
                },
                {
                  "kind": "text",
                  "text": ", or the "
                },
                {
                  "kind": "code",
                  "text": "Throughput Capacity"
                },
                {
                  "kind": "text",
                  "text": " of the limiting node or edge"
                }
              ]
            ]
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "The "
            },
            {
              "kind": "strong",
              "text": "Repair"
            },
            {
              "kind": "text",
              "text": " panel ranks what to fix first: only directly damaged elements can be repaired, and each is scored by the Operativity it would return along its responsibility chains (§2.5), and again per repair hour."
            }
          ]
        }
      ]
    },
    {
      "id": "analysis-results",
      "n": 6,
      "title": "Analysis results",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "The Analysis window scores every element. It floats over the canvas — drag its title bar to move it, its edges to resize it, and the − button to roll it up when you want the canvas back."
            }
          ]
        },
        {
          "type": "table",
          "head": [
            "Family",
            "Examples",
            "Cost"
          ],
          "rows": [
            [
              [
                {
                  "kind": "strong",
                  "text": "Topological"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "betweenness, reachability, communities"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "runs in the browser, instant"
                }
              ]
            ],
            [
              [
                {
                  "kind": "strong",
                  "text": "Model-based"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "Vitality, Shapley"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "re-runs the engine once per element or coalition — needs the server"
                }
              ]
            ]
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "The panel shows the engine call count before a model-based run starts, and Cancel keeps whatever it has computed."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "strong",
              "text": "OI node weight"
            },
            {
              "kind": "text",
              "text": " decides which node attribute weights the Operativity Score. Changing it re-scores the result already computed — no new engine calls, nothing lost — so several weightings can be tried on one expensive run."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "Scores are painted onto the elements as soon as the metric finishes. The canvas legend swaps its Functionality scale for the metric's own key, because the colours no longer mean Functionality. "
            },
            {
              "kind": "strong",
              "text": "Clear heatmap"
            },
            {
              "kind": "text",
              "text": ", a Reset, or closing the Analysis window brings back the usual Functionality colours."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "After a Shapley run, "
            },
            {
              "kind": "strong",
              "text": "Export Shapley values (JSON)"
            },
            {
              "kind": "text",
              "text": " saves one φ̂ per element plus the seed the run used, so the same estimate can be replayed later."
            }
          ]
        }
      ]
    },
    {
      "id": "saving-and-loading",
      "n": 7,
      "title": "Saving and loading",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "The "
            },
            {
              "kind": "strong",
              "text": "File"
            },
            {
              "kind": "text",
              "text": " button in the Topbar opens four tabs."
            }
          ]
        },
        {
          "type": "table",
          "head": [
            "Tab",
            "What it does"
          ],
          "rows": [
            [
              [
                {
                  "kind": "strong",
                  "text": "Local"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "Save to your computer as "
                },
                {
                  "kind": "code",
                  "text": ".json"
                },
                {
                  "kind": "text",
                  "text": ", or open one; the last 10 saves kept in this browser. Plus a backup folder, written to every time you close the tab."
                }
              ]
            ],
            [
              [
                {
                  "kind": "strong",
                  "text": "Cloud"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "Save to your account and open it on any device. Last 10 kept. Needs sign-in with Sync."
                }
              ]
            ],
            [
              [
                {
                  "kind": "strong",
                  "text": "Import"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "Build a project from an EPANET "
                },
                {
                  "kind": "code",
                  "text": ".inp"
                },
                {
                  "kind": "text",
                  "text": " file or a FRAM model ("
                },
                {
                  "kind": "code",
                  "text": ".xfmv"
                },
                {
                  "kind": "text",
                  "text": ", §7.4)."
                }
              ]
            ],
            [
              [
                {
                  "kind": "strong",
                  "text": "New"
                }
              ],
              [
                {
                  "kind": "text",
                  "text": "Start a fresh project. The current one stays open until the setup is finished, so Cancel costs nothing."
                }
              ]
            ]
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "strong",
              "text": "A picture of the canvas"
            },
            {
              "kind": "text",
              "text": ": right-click the Canvas and choose "
            },
            {
              "kind": "strong",
              "text": "Download SVG"
            },
            {
              "kind": "text",
              "text": " or "
            },
            {
              "kind": "strong",
              "text": "Download PNG"
            },
            {
              "kind": "text",
              "text": ". Tick "
            },
            {
              "kind": "strong",
              "text": "Print style"
            },
            {
              "kind": "text",
              "text": " first for a figure on a page: the background is transparent and the node names are larger."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "Local and cloud saves are independent: clearing the browser does not touch the cloud saves, and deleting a cloud save does not touch the computer."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "strong",
              "text": "Auto-save"
            },
            {
              "kind": "text",
              "text": " (Cloud tab) keeps one spare copy that updates as you work. It never replaces one of the 10 cloud saves. Switching it off deletes it."
            }
          ]
        },
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "The "
            },
            {
              "kind": "strong",
              "text": "AI"
            },
            {
              "kind": "text",
              "text": " menu in the Topbar holds the three windows that work with an LLM or an agent: "
            },
            {
              "kind": "strong",
              "text": "LLM Design"
            },
            {
              "kind": "text",
              "text": " (§7.1), "
            },
            {
              "kind": "strong",
              "text": "Expectations"
            },
            {
              "kind": "text",
              "text": " (§7.2) and "
            },
            {
              "kind": "strong",
              "text": "Agent"
            },
            {
              "kind": "text",
              "text": " (§7.3)."
            }
          ]
        },
        {
          "type": "sub",
          "title": "7.1 LLM Design",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "AI → LLM Design"
                },
                {
                  "kind": "text",
                  "text": " in the Topbar shows everything the project and its configuration save as a tree, each part as JSON you can edit by hand or with an LLM:"
                }
              ]
            },
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "strong",
                    "text": "Project"
                  },
                  {
                    "kind": "text",
                    "text": " — Project info, Canvases, Nodes and Edges (each grouped by the canvas they are on), Scorecard, Temporal Simulations."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Configuration"
                  },
                  {
                    "kind": "text",
                    "text": " — Events, Categories, the Functionality scale, the rest."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Bulk operations"
                  },
                  {
                    "kind": "text",
                    "text": " — changes by rule, for many elements at once: \"scale every Source's supply by 0.5\", \"set importance 2 on every Service\", \"delete every node whose label contains "
                  },
                  {
                    "kind": "em",
                    "text": "spare"
                  },
                  {
                    "kind": "text",
                    "text": "\", plus adding, updating or deleting Events, Categories, canvases and simulations by id. The box opens on an example that uses your model. The preview lists each change with what it matched, changed and skipped."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Any level opens: a group shows everything under it, so one edit there changes many items; a single item shows just that one. Deleting a node in Nodes also deletes its edges and takes it off every canvas, and deleting an Event in Events removes its vulnerability levels; a node added under a canvas is placed on it. The undo history is not shown and cannot be changed."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Copy with context for an LLM"
                },
                {
                  "kind": "text",
                  "text": " copies the open part with this model's ids and names. Paste the reply and it is checked at once (after an edit by hand too, a moment after the last key; "
                },
                {
                  "kind": "strong",
                  "text": "Check & preview"
                },
                {
                  "kind": "text",
                  "text": " checks again): every change is shown as before → after, or every problem is listed, and "
                },
                {
                  "kind": "strong",
                  "text": "Copy the problems for the LLM"
                },
                {
                  "kind": "text",
                  "text": " hands them back to it to fix. In Bulk operations each change has a tick: untick the ones you don't want. Nothing changes until you press "
                },
                {
                  "kind": "strong",
                  "text": "Apply"
                },
                {
                  "kind": "text",
                  "text": ". The project as it was is kept in Recent saves first, and "
                },
                {
                  "kind": "strong",
                  "text": "Undo this edit"
                },
                {
                  "kind": "text",
                  "text": " puts it back; so does "
                },
                {
                  "kind": "code",
                  "text": "Ctrl+Z"
                },
                {
                  "kind": "text",
                  "text": ", as one step."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Recipes"
                },
                {
                  "kind": "text",
                  "text": " do a whole job for you, even if you don't know CASCADE yet. Pick one, type or paste what it asks for, "
                },
                {
                  "kind": "strong",
                  "text": "Copy for the LLM"
                },
                {
                  "kind": "text",
                  "text": ", and paste its reply into Bulk operations:"
                }
              ]
            },
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "strong",
                    "text": "Model from a description"
                  },
                  {
                    "kind": "text",
                    "text": ": describe your organisation in your own words. The LLM asks what it needs, then builds the model."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Import an organisation's data"
                  },
                  {
                    "kind": "text",
                    "text": ": paste an asset list, a table or a document."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Red-team Events"
                  },
                  {
                    "kind": "text",
                    "text": ": an LLM with no stake in your organisation proposes hazards across sectors (weather, outages, cyber, supply chain, staff, combinations) and what each one strikes."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Calibrate against what you know"
                  },
                  {
                    "kind": "text",
                    "text": ": say how your system behaves; the LLM writes Expectations (§7.2) and the changes that make the model agree."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Explain the current state"
                  },
                  {
                    "kind": "text",
                    "text": ": what is degraded and why, in plain words. Its answer stays in your LLM."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The first time you copy for an LLM, the app reminds you that your model's names leave your computer when you paste them. Use a chat that keeps no history, or an LLM running on your machine. Tick "
                },
                {
                  "kind": "em",
                  "text": "Don't tell me again"
                },
                {
                  "kind": "text",
                  "text": " to stop the reminder."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "What LLM Design adds is marked "
                },
                {
                  "kind": "strong",
                  "text": "unconfirmed"
                },
                {
                  "kind": "text",
                  "text": ", with the LLM's reason, in the Inspector and in the Events tab, where an LLM's frequency shows as an estimate. "
                },
                {
                  "kind": "strong",
                  "text": "Confirm"
                },
                {
                  "kind": "text",
                  "text": " it once you have checked it; the Inspector confirms a whole selection at once."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "You can also start from where you are: right-click the Canvas ("
                },
                {
                  "kind": "strong",
                  "text": "Ask an LLM about the selected"
                },
                {
                  "kind": "text",
                  "text": "), the robot button in the Inspector's header, "
                },
                {
                  "kind": "strong",
                  "text": "Red-team Events with an LLM"
                },
                {
                  "kind": "text",
                  "text": " in the Events tab, or "
                },
                {
                  "kind": "strong",
                  "text": "Explain with an LLM"
                },
                {
                  "kind": "text",
                  "text": " in the Analysis window. Pasting an LLM's reply onto the Canvas opens it in Bulk operations, already checked."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "7.2 Expectations",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "AI → Expectations"
                },
                {
                  "kind": "text",
                  "text": " in the Topbar holds what you know your system does, in your own words, each with a check the app runs against the model: "
                },
                {
                  "kind": "em",
                  "text": "\"if the grid fails, the hospital runs 8 hours on its generators, then stops\""
                },
                {
                  "kind": "text",
                  "text": ", "
                },
                {
                  "kind": "em",
                  "text": "\"the June payout is about half the January balance\""
                },
                {
                  "kind": "text",
                  "text": ". A model that passes the Expectations you confirmed is one you have reason to trust."
                }
              ]
            },
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "strong",
                    "text": "Run all"
                  },
                  {
                    "kind": "text",
                    "text": " (or ▶ on one) runs each check on a copy of the model: its Events on the Reset model, a Propagation, and the comparison; or a Temporal Simulation and one column of its Run table. Your model does not change. Each Propagation counts as one Engine Evaluation."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "Each result says "
                  },
                  {
                    "kind": "strong",
                    "text": "Pass"
                  },
                  {
                    "kind": "text",
                    "text": ", "
                  },
                  {
                    "kind": "strong",
                    "text": "Fail"
                  },
                  {
                    "kind": "text",
                    "text": " or "
                  },
                  {
                    "kind": "strong",
                    "text": "Cannot run"
                  },
                  {
                    "kind": "text",
                    "text": " (it names something the model does not have), with every element's actual value and, when it is degraded, what caused it."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Calibrate with an LLM"
                  },
                  {
                    "kind": "text",
                    "text": " opens the Recipe of the same name: say what you know, and the LLM writes the Expectations and the changes that should make the model agree. Apply them, run, and "
                  },
                  {
                    "kind": "strong",
                    "text": "Copy results for the LLM"
                  },
                  {
                    "kind": "text",
                    "text": " to hand back what still fails."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "An Expectation an LLM or an agent wrote is "
                  },
                  {
                    "kind": "strong",
                    "text": "unconfirmed"
                  },
                  {
                    "kind": "text",
                    "text": " until you "
                  },
                  {
                    "kind": "strong",
                    "text": "Confirm"
                  },
                  {
                    "kind": "text",
                    "text": " that the statement is true of your system. ✎ edits the statement and its check (JSON); every edit is one "
                  },
                  {
                    "kind": "code",
                    "text": "Ctrl+Z"
                  },
                  {
                    "kind": "text",
                    "text": " step."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Results last for the session and are not saved with the project."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "7.3 Working with an agent",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "An agent (Claude Code, Claude Desktop, an LLM running on your machine or on a server you trust) can work in your open project with you: interview you, write your Expectations, build the model, run it and explain what it finds. "
                },
                {
                  "kind": "strong",
                  "text": "AI → Agent"
                },
                {
                  "kind": "text",
                  "text": " in the Topbar is where you stay in charge of it."
                }
              ]
            },
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "strong",
                    "text": "Your project is yours."
                  },
                  {
                    "kind": "text",
                    "text": " The agent reads the model and runs scenarios, Expectations and Temporal Simulations on copies; it never changes the model. Every change it wants arrives as a "
                  },
                  {
                    "kind": "strong",
                    "text": "Proposal"
                  },
                  {
                    "kind": "text",
                    "text": ": the same before → after preview as LLM Design, with a tick per change. "
                  },
                  {
                    "kind": "strong",
                    "text": "Apply"
                  },
                  {
                    "kind": "text",
                    "text": " writes the ticked ones ("
                  },
                  {
                    "kind": "code",
                    "text": "Ctrl+Z"
                  },
                  {
                    "kind": "text",
                    "text": " undoes them as one step); "
                  },
                  {
                    "kind": "strong",
                    "text": "Reject"
                  },
                  {
                    "kind": "text",
                    "text": " says no, with a reason it reads if you give one. What it adds is marked unconfirmed until you confirm it."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Agent Kit"
                  },
                  {
                    "kind": "text",
                    "text": " downloads what the agent needs: "
                  },
                  {
                    "kind": "code",
                    "text": "AGENTS.md"
                  },
                  {
                    "kind": "text",
                    "text": " (how to work with you), "
                  },
                  {
                    "kind": "code",
                    "text": "SETUP.md"
                  },
                  {
                    "kind": "text",
                    "text": ", the references, this project's context, and "
                  },
                  {
                    "kind": "code",
                    "text": "cascade-mcp.mjs"
                  },
                  {
                    "kind": "text",
                    "text": ", the small program that connects it to this tab."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "To connect"
                  },
                  {
                    "kind": "text",
                    "text": " (the window shows these steps, ready to copy). The agent is a program you start yourself; it reaches this tab through CASCADE's server."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Agent Kit"
                  },
                  {
                    "kind": "text",
                    "text": ": download it and unzip it into a folder. You need Node.js 22 or newer."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "A token: open "
                  },
                  {
                    "kind": "strong",
                    "text": "Personal tokens"
                  },
                  {
                    "kind": "text",
                    "text": ", "
                  },
                  {
                    "kind": "strong",
                    "text": "Create"
                  },
                  {
                    "kind": "text",
                    "text": " one and copy it (shown once). Without sign-in (a local CASCADE) there are no tokens and the agent connects with the word "
                  },
                  {
                    "kind": "code",
                    "text": "local"
                  },
                  {
                    "kind": "text",
                    "text": "."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "In a terminal inside that folder, add CASCADE to your agent; for Claude Code the window gives the command, other agents are in "
                  },
                  {
                    "kind": "code",
                    "text": "SETUP.md"
                  },
                  {
                    "kind": "text",
                    "text": "."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Pair this tab"
                  },
                  {
                    "kind": "text",
                    "text": ". When the agent connects, the window names it: "
                  },
                  {
                    "kind": "strong",
                    "text": "Approve"
                  },
                  {
                    "kind": "text",
                    "text": " or "
                  },
                  {
                    "kind": "strong",
                    "text": "Decline"
                  },
                  {
                    "kind": "text",
                    "text": ". Nothing happens before you approve, and closing the tab or "
                  },
                  {
                    "kind": "strong",
                    "text": "Disconnect"
                  },
                  {
                    "kind": "text",
                    "text": " ends it. Revoke the token when you are done."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "Once approved, talk to the agent in its own chat; what it wants to change comes back here as Proposals. The steps stay open until an agent has been here, then fold away."
                  }
                ],
                [
                  {
                    "kind": "text",
                    "text": "The window lists everything the agent did this session. Its runs count against your engine quota like your own."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "What you show the agent leaves your computer for wherever that agent's LLM runs: choose one you trust with your organisation's names."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "7.4 Importing a FRAM model",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "File → Import → "
                },
                {
                  "kind": "strong",
                  "text": "Import FRAM model (.xfmv)"
                },
                {
                  "kind": "text",
                  "text": " opens a model saved by the FRAM Model Visualiser and replaces the current project with it. Each function becomes a node where you drew it, and each coupling an edge (a function with several different outputs gets a small node per output). Two functions producing the same output text are alternatives: the consumer stays up while either does. If you grouped functions in FMV, each group becomes a Canvas of its own (a nested group joins its outermost one); ungrouped functions and background functions get a Canvas each. In the "
                },
                {
                  "kind": "strong",
                  "text": "All"
                },
                {
                  "kind": "text",
                  "text": " view, collapse a Canvas to read the model group by group (§2.6)."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The rule on each function says that one degraded input is absorbed by a level, while two coinciding ones pass in full (with level offsets, §3.2). Four levels: nominal, variable, severe, not performed. The file's FMI profiles (All / Any / None) are ignored."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "A FRAM file holds no scenario. To run one, add an Event (Config → Events) and set the vulnerability of the functions it reaches: a function the analysis calls "
                },
                {
                  "kind": "em",
                  "text": "variable"
                },
                {
                  "kind": "text",
                  "text": " or "
                },
                {
                  "kind": "em",
                  "text": "delayed"
                },
                {
                  "kind": "text",
                  "text": " drops one level, one "
                },
                {
                  "kind": "em",
                  "text": "not performed"
                },
                {
                  "kind": "text",
                  "text": " drops to the bottom. A rule your analysis states only in words (\"if F12 and F17 are both degraded, F20 is severe\") is an ordinary Specific rule. Needs a signed-in account (the conversion runs on the server)."
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "server-and-roles",
      "n": 8,
      "title": "Server and roles",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "strong",
              "text": "Propagate"
            },
            {
              "kind": "text",
              "text": " and the model-based analyses (Shapley, Vitality) need the server and "
            },
            {
              "kind": "code",
              "text": "can_propagate"
            },
            {
              "kind": "text",
              "text": " — "
            },
            {
              "kind": "code",
              "text": "analyst"
            },
            {
              "kind": "text",
              "text": " and above. "
            },
            {
              "kind": "strong",
              "text": "Sync"
            },
            {
              "kind": "text",
              "text": " needs "
            },
            {
              "kind": "code",
              "text": "can_sync"
            },
            {
              "kind": "text",
              "text": ". Everything else, including topological analysis, works offline. Roles also carry a node cap and an engine-evaluation budget per minute."
            }
          ]
        }
      ]
    },
    {
      "id": "temporal-simulation",
      "n": 9,
      "title": "Temporal Simulation",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "A Temporal Simulation runs the model over many periods: hours, days, months. Each period applies its changes, then propagates, and quantities that persist from one period to the next (a tank, a budget, hours owed) carry over. A project holds as many as you like, saved with it; "
            },
            {
              "kind": "strong",
              "text": "Simulate"
            },
            {
              "kind": "text",
              "text": " in the Action Bar opens them. The picker at the top of the window selects the one the tabs edit and "
            },
            {
              "kind": "strong",
              "text": "Run"
            },
            {
              "kind": "text",
              "text": " runs, and adds ("
            },
            {
              "kind": "strong",
              "text": "New"
            },
            {
              "kind": "text",
              "text": "), copies ("
            },
            {
              "kind": "strong",
              "text": "Duplicate"
            },
            {
              "kind": "text",
              "text": ") or removes ("
            },
            {
              "kind": "strong",
              "text": "Delete"
            },
            {
              "kind": "text",
              "text": ") one; its name is its Timeline's name. A run uses the scope picked in front of Propagate, Simulate and Analyse (one scope for the three), "
            },
            {
              "kind": "em",
              "text": "global"
            },
            {
              "kind": "text",
              "text": " or "
            },
            {
              "kind": "em",
              "text": "local"
            },
            {
              "kind": "text",
              "text": " on the active canvas, and saves it with the Temporal Simulation."
            }
          ]
        },
        {
          "type": "sub",
          "title": "9.1 The definition",
          "blocks": [
            {
              "type": "list",
              "ordered": false,
              "items": [
                [
                  {
                    "kind": "strong",
                    "text": "Timeline."
                  },
                  {
                    "kind": "text",
                    "text": " A list of "
                  },
                  {
                    "kind": "strong",
                    "text": "Steps"
                  },
                  {
                    "kind": "text",
                    "text": ". A Step is a period label, a unit (hour, day, week, month, quarter, year, or none) and a repeat count: "
                  },
                  {
                    "kind": "code",
                    "text": "2024-01"
                  },
                  {
                    "kind": "text",
                    "text": ", month, 12 is a year of months, labelled "
                  },
                  {
                    "kind": "code",
                    "text": "2024-01"
                  },
                  {
                    "kind": "text",
                    "text": " … "
                  },
                  {
                    "kind": "code",
                    "text": "2024-12"
                  },
                  {
                    "kind": "text",
                    "text": ". Each Step has "
                  },
                  {
                    "kind": "strong",
                    "text": "Phases"
                  },
                  {
                    "kind": "text",
                    "text": ". A Phase applies its Events, then optionally propagates. An Event in a Phase fires every period of its Step, or every N-th. An Event meant only for simulations (a repair, a settlement) is marked "
                  },
                  {
                    "kind": "em",
                    "text": "Temporal Simulation only"
                  },
                  {
                    "kind": "text",
                    "text": " in Config → Events, which keeps it off the Action Bar."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Parameters."
                  },
                  {
                    "kind": "text",
                    "text": " Named numbers this Temporal Simulation's operations read, above the grid: a policy's share or threshold, written once. Each shows how many operations read it; renaming one renames it in the profile. Names are letters, digits and "
                  },
                  {
                    "kind": "code",
                    "text": "_"
                  },
                  {
                    "kind": "text",
                    "text": ", so they also work as spreadsheet headers."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Profile."
                  },
                  {
                    "kind": "text",
                    "text": " The grid under the Timeline: one row per value that changes over time (a demand, a supply), one cell per period. A row is an Attribute Operation (§4) with a value per period; a "
                  },
                  {
                    "kind": "code",
                    "text": "set"
                  },
                  {
                    "kind": "text",
                    "text": " value stays until the next one, shown greyed in the cells after it. A row can multiply its value by factors: "
                  },
                  {
                    "kind": "em",
                    "text": "× Parameter"
                  },
                  {
                    "kind": "text",
                    "text": ", "
                  },
                  {
                    "kind": "em",
                    "text": "× Series"
                  },
                  {
                    "kind": "text",
                    "text": " (a project table by element and period, read at the period being run) and "
                  },
                  {
                    "kind": "em",
                    "text": "× of"
                  },
                  {
                    "kind": "text",
                    "text": ". A factor with no value (an undeclared Parameter, a Series with no value at that period) refuses the write for that element, and Check lists it before the run."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Series."
                  },
                  {
                    "kind": "text",
                    "text": " Tables of numbers by element and period that belong to the project, so every Temporal Simulation reads them: hours worked per activity per month, a demand forecast. The Series tab shows one at a time, elements down and the selected Temporal Simulation's periods across; a "
                  },
                  {
                    "kind": "code",
                    "text": "*"
                  },
                  {
                    "kind": "text",
                    "text": " row serves every element without its own. Paste a block copied from a spreadsheet into a cell to fill the rows below and the periods after it. A cell a run would read but that is empty is marked. Renaming a Series renames it in every Temporal Simulation; Events that read it are listed for you to rename in Config → Events."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Metrics."
                  },
                  {
                    "kind": "text",
                    "text": " Your own read-outs, computed per period (§9.4)."
                  }
                ],
                [
                  {
                    "kind": "strong",
                    "text": "Text."
                  },
                  {
                    "kind": "text",
                    "text": " The whole definition as JSON, to edit in bulk or hand to an LLM: "
                  },
                  {
                    "kind": "em",
                    "text": "Copy with context for an LLM"
                  },
                  {
                    "kind": "text",
                    "text": " adds a primer, the format and this project's elements; paste the reply back and "
                  },
                  {
                    "kind": "em",
                    "text": "Check"
                  },
                  {
                    "kind": "text",
                    "text": ": besides the format, Check tries the profile on your model and lists any operation a run would refuse (a field an element does not have) and any Metric nothing can answer. Then "
                  },
                  {
                    "kind": "em",
                    "text": "Apply"
                  },
                  {
                    "kind": "text",
                    "text": ". Events and the rest of the model change through LLM Design (§7.1)."
                  }
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Every change over time goes in before a run, as a profile value or a Phase Event. Each edit is saved into the project once it is complete; until then, the line under the window's title says what is missing, and the project keeps the last complete definition."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "9.2 Stocks",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "A "
                },
                {
                  "kind": "strong",
                  "text": "Stock"
                },
                {
                  "kind": "text",
                  "text": " is a capacity with a level that persists across periods. In the Inspector's "
                },
                {
                  "kind": "strong",
                  "text": "Capacities"
                },
                {
                  "kind": "text",
                  "text": ", the database icon beside a supply (or under an edge's capacity) turns the number into a Stock:"
                }
              ]
            },
            {
              "type": "table",
              "head": [
                "Field",
                "Means"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "text",
                      "text": "Rate per period"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "what the plain number carried"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "Level"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "what is on hand; positive = available to draw, negative = owed"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "Min / Max"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "the bounds of the level; Min defaults to 0, Max to none"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "Max draw"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "the most the level may add to supply in one period"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "Inflow"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "credited each period; defaults to the rate"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "text",
                      "text": "Retention / Efficiency"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "multipliers on the level and on the inflow (decay, interest, loss)"
                    }
                  ]
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "A Stock supplies its rate plus what its level can give above Min. After each period's last propagating Phase its level moves once: "
                },
                {
                  "kind": "strong",
                  "text": "level + inflow − delivered"
                },
                {
                  "kind": "text",
                  "text": ", kept between Min and Max; what the bounds cut off is reported. A damaged Stock credits a share of its inflow, the share its Functionality carries (§2.2)."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Storage"
                },
                {
                  "kind": "text",
                  "text": " (the toggle, nodes only) is a tank: it takes water from its own Category's network and feeds it back. Other sources serve the consumers first and the tank covers only what they cannot; it fills last, from what is left after every consumer, up to Max fill. Tanks reaching the same zone draw and fill by the same fraction of what each offers."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "A node Stock with a rate integrates only while it is its Category's one source; an edge Stock only while its target has one incoming edge of that Category. Otherwise the run skips it and says so. Undeclared edge and throughput capacities in a Category with a Stock default to its largest supply, draw included; the Inspector asks you to declare them."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "9.3 Running",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Run"
                },
                {
                  "kind": "text",
                  "text": " needs an account allowed to Propagate. It copies the model, resets the copy (§4) and runs every period in order, one Propagation, with the shared scope (§2.6), for each propagating Phase; each counts as one Engine Evaluation. One run at a time: to run another Temporal Simulation, end this run first. A progress bar shows how far it is; "
                },
                {
                  "kind": "strong",
                  "text": "Cancel"
                },
                {
                  "kind": "text",
                  "text": ", a refused request or an engine error keeps nothing and names the period it stopped in."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Between periods, every element's Functionality returns to what Events left it at, and each Propagation recomputes shortage from that period's supply. So a consumer recovers when its supply comes back, while damage an Event caused stands until another Event repairs it. Nothing counts down repair times or backups on its own: a repair is an Event in its period, and time passes only where a Phase lets hours pass (the clock field in its row)."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "When the run ends, the "
                },
                {
                  "kind": "strong",
                  "text": "Run View"
                },
                {
                  "kind": "text",
                  "text": " shows it. Pick a period in the Run tab, or step through them in the strip under the Action Bar: the canvas and the Inspector show that period's end. Your model, its configuration and your Temporal Simulations are read-only while a run is shown: the Config window's "
                },
                {
                  "kind": "strong",
                  "text": "Save"
                },
                {
                  "kind": "text",
                  "text": " waits, keeping your changes, until you end the run. Using a blocked control makes "
                },
                {
                  "kind": "strong",
                  "text": "End run"
                },
                {
                  "kind": "text",
                  "text": " pulse. A run reads everything it needs when you press "
                },
                {
                  "kind": "strong",
                  "text": "Run"
                },
                {
                  "kind": "text",
                  "text": ", so nothing changed afterwards reaches it. "
                },
                {
                  "kind": "strong",
                  "text": "End run"
                },
                {
                  "kind": "text",
                  "text": " or "
                },
                {
                  "kind": "strong",
                  "text": "Reset"
                },
                {
                  "kind": "text",
                  "text": " returns the model exactly as it was. The run itself is not saved."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "9.4 Reading a run",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The "
                },
                {
                  "kind": "strong",
                  "text": "Run table"
                },
                {
                  "kind": "text",
                  "text": " has a row per period: the Operativity Score, the coverage of each flow Category (delivered ÷ demand), each Category's total stock level, then your Metrics. Untick a standard one at the top of the Metrics tab to hide it. A Metric selects elements with a filter (§4), reads a field (its value at the period's end, or its change over the period or one Phase) and aggregates it: sum, mean, min, max, count, a percentile, or the share of values passing a comparison. A Metric no selected element can answer shows \"—\". "
                },
                {
                  "kind": "strong",
                  "text": "Export CSV"
                },
                {
                  "kind": "text",
                  "text": " saves the table."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Above the table, "
                },
                {
                  "kind": "strong",
                  "text": "Results"
                },
                {
                  "kind": "text",
                  "text": " has a card per column: its value at the selected period, its minimum, mean and maximum across the run, and a line of the whole run. Click a line to select the period under the pointer."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Compare"
                },
                {
                  "kind": "text",
                  "text": " (a tab of the Simulate window) weighs several Temporal Simulations against each other: tick them and press Compare. Each runs in turn as Run does, on its own Reset copy of the model, without opening the Run View. The table then has a row per Temporal Simulation and a column per Metric, matched by name, showing the run's End, Mean, Min, Max or Total (the sum over periods, for a per-period flow). Click a Metric's name to chart it over time, one line per Temporal Simulation. "
                },
                {
                  "kind": "strong",
                  "text": "Export CSV"
                },
                {
                  "kind": "text",
                  "text": " writes all five statistics. The comparison is kept for the session; editing a Temporal Simulation marks it out of date."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Sweep Parameters"
                },
                {
                  "kind": "text",
                  "text": " runs one Temporal Simulation once per combination of values of its Parameters, beside the ticked ones: choose it, a Parameter and its values ("
                },
                {
                  "kind": "code",
                  "text": "0.10, 0.15, 0.20"
                },
                {
                  "kind": "text",
                  "text": ", or "
                },
                {
                  "kind": "code",
                  "text": "0.1 to 0.3 step 0.05"
                },
                {
                  "kind": "text",
                  "text": "; at most 50), and add more Parameters with "
                },
                {
                  "kind": "strong",
                  "text": "+ Parameter"
                },
                {
                  "kind": "text",
                  "text": ". Every combination is one run, named after its values, up to 500 runs. A second chart then plots the chosen statistic of the chosen Metric against one swept Parameter (pick it in the chart's title), with a line for each combination of the others. With two or more swept Parameters, the "
                },
                {
                  "kind": "strong",
                  "text": "Sweep Map"
                },
                {
                  "kind": "text",
                  "text": " lays the same statistic out over two of them, one cell per run: pick the Parameter across and the one up in the map's title, and the value of each other swept Parameter beside them. Darker is higher; hover a cell for its values. The CSV has a column per swept Parameter."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Level Mode"
                },
                {
                  "kind": "text",
                  "text": " (Canvas colours → Level) recolours each Stock by its level, or its change over the period, divided by its reference: its own "
                },
                {
                  "kind": "em",
                  "text": "level reference"
                },
                {
                  "kind": "text",
                  "text": " or "
                },
                {
                  "kind": "em",
                  "text": "change reference"
                },
                {
                  "kind": "text",
                  "text": ", else max(|Min|, |Max|). The bands are the "
                },
                {
                  "kind": "strong",
                  "text": "Level Scale"
                },
                {
                  "kind": "text",
                  "text": ", under Config → Functionality Scale; elements without a Stock turn light grey."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "Save to Scorecard"
                },
                {
                  "kind": "text",
                  "text": " keeps the ticked periods of the Run table (all of them unless you untick some) together, as one entry: per period its end state, the table's values and its Stocks, with each Metric's minimum and mean across the run. On the Scorecard, a slider steps through the saved periods and the network switches between Functionality, Stock level, Stock change and Stock average. When the entry holds Stocks and more than one period, it also lists each Stock's average level over the saved periods, divided by its reference, with the colour and name of its Level Scale band. The run's start is stored once and each period only what changed since it."
                }
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "9.5 Importing an aqueduct",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "The EPANET import (File → Import EPANET .inp, "
                },
                {
                  "kind": "em",
                  "text": "Replace project"
                },
                {
                  "kind": "text",
                  "text": ") has a "
                },
                {
                  "kind": "strong",
                  "text": "For a Temporal Simulation"
                },
                {
                  "kind": "text",
                  "text": " option. Each tank then becomes storage, sized from its geometry and its pipes, and the project gets a starting simulation from the file: hourly periods over its duration, each consumer's demand pattern as profile values, and each timed control as an Event in its hour. Controls that depend on a tank's level are listed as skipped: a full tank already stops taking water."
                }
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Two samples show the whole feature: "
                },
                {
                  "kind": "strong",
                  "text": "Net1 — an aqueduct over a day"
                },
                {
                  "kind": "text",
                  "text": " (a pump outage, a repair and an evening surge drain and refill the tank) and the "
                },
                {
                  "kind": "strong",
                  "text": "IJDRR example"
                },
                {
                  "kind": "text",
                  "text": ", whose Timeline is a year with two earthquakes and a repair."
                }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "keyboard-shortcuts",
      "n": 10,
      "title": "Keyboard shortcuts",
      "blocks": [
        {
          "type": "paragraph",
          "spans": [
            {
              "kind": "text",
              "text": "Every shortcut the editor listens for. They are ignored while you are typing in a text field, so they never fight the Inspector. "
            },
            {
              "kind": "code",
              "text": "Ctrl"
            },
            {
              "kind": "text",
              "text": " is "
            },
            {
              "kind": "code",
              "text": "⌘"
            },
            {
              "kind": "text",
              "text": " on macOS."
            }
          ]
        },
        {
          "type": "sub",
          "title": "Editing",
          "blocks": [
            {
              "type": "table",
              "head": [
                "Key",
                "Does"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "code",
                      "text": "Ctrl+Z"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Undo the last change to the project: an Element, a Temporal Simulation, a Series, the Config window's Apply or an LLM Design edit. Typing into one field is one change, however many letters."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "code",
                      "text": "Ctrl+Y"
                    },
                    {
                      "kind": "text",
                      "text": " or "
                    },
                    {
                      "kind": "code",
                      "text": "Ctrl+Shift+Z"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Redo."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "code",
                      "text": "Ctrl+A"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Select every element on the current Canvas, and open the Inspector."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "code",
                      "text": "Ctrl+C"
                    },
                    {
                      "kind": "text",
                      "text": " / "
                    },
                    {
                      "kind": "code",
                      "text": "Ctrl+V"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Copy the selection, and paste it onto the active Canvas."
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "code",
                      "text": "Delete"
                    },
                    {
                      "kind": "text",
                      "text": " or "
                    },
                    {
                      "kind": "code",
                      "text": "Backspace"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Delete the selected nodes and edges."
                    }
                  ]
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "Scenario",
          "blocks": [
            {
              "type": "table",
              "head": [
                "Key",
                "Does"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "code",
                      "text": "Ctrl+R"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Clear the most recently applied Event, and the cascade computed from it — a Propagation whose Event is gone describes nothing. Other Events stay applied but un-propagated; re-run Propagation for the new cascade. Your own edits are untouched, and "
                    },
                    {
                      "kind": "code",
                      "text": "Ctrl+Z"
                    },
                    {
                      "kind": "text",
                      "text": " brings the Event and its cascade back. It takes over the browser's reload shortcut while the canvas has focus; use "
                    },
                    {
                      "kind": "code",
                      "text": "F5"
                    },
                    {
                      "kind": "text",
                      "text": " to reload."
                    }
                  ]
                ]
              ]
            }
          ]
        },
        {
          "type": "sub",
          "title": "View and tools",
          "blocks": [
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "text",
                  "text": "Single letters, no modifier."
                }
              ]
            },
            {
              "type": "table",
              "head": [
                "Key",
                "Does"
              ],
              "rows": [
                [
                  [
                    {
                      "kind": "code",
                      "text": "V"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Select tool"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "code",
                      "text": "N"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Add node"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "code",
                      "text": "E"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Add edge"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "code",
                      "text": "H"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Pan (drag the canvas)"
                    }
                  ]
                ],
                [
                  [
                    {
                      "kind": "code",
                      "text": "F"
                    }
                  ],
                  [
                    {
                      "kind": "text",
                      "text": "Fit the whole network on screen"
                    }
                  ]
                ]
              ]
            },
            {
              "type": "paragraph",
              "spans": [
                {
                  "kind": "strong",
                  "text": "IT · EN"
                },
                {
                  "kind": "text",
                  "text": ", at the right of the Topbar, switches the interface between Italian and English. The model, its rules and the files it saves stay as written."
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

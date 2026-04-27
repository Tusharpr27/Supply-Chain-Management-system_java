package com.supplychain.event;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LowInventoryEvent {

    private final Long inventoryId;
    private final int threshold;
}

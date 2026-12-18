<?php

declare(strict_types=1);

namespace ControlAltDelete\ColissimoHyva\Test\Integration;

use Magewirephp\Magewire\Component;
use Magewirephp\Magewire\Features\SupportEvents\Event;

/**
 * A dispatched browser event has moved twice: Magewire 2 kept it on the component, 3.7 forwarded
 * it into the data store and 3.8 put it back on the component for the v1bc compatibility layer to
 * deliver. Collect from both places rather than deciding on the version.
 */
class DispatchedEvents
{
    private const MAGEWIRE_THREE_STORE = 'Magewirephp\Magewire\store';

    /** @return array<int, string> */
    public static function namesOf(Component $component): array
    {
        return array_values(
            array_merge(
                self::namesFromBrowserEventQueue($component),
                self::namesFromDataStore($component)
            )
        );
    }

    /** @return array<int, string> */
    private static function namesFromDataStore(Component $component): array
    {
        $store = self::MAGEWIRE_THREE_STORE;

        if (!function_exists($store)) {
            return [];
        }

        return array_map(
            static fn (Event $event): string => $event->serialize()['name'],
            $store($component)->get('dispatched', [])
        );
    }

    /** @return array<int, string> */
    private static function namesFromBrowserEventQueue(Component $component): array
    {
        return array_map(
            static fn (array $event): string => $event['event'],
            $component->getBrowserEvents()
        );
    }
}

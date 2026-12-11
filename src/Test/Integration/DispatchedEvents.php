<?php

declare(strict_types=1);

namespace ControlAltDelete\ColissimoHyva\Test\Integration;

use Magewirephp\Magewire\Component;
use Magewirephp\Magewire\Features\SupportEvents\Event;

/**
 * Magewire 2 queued browser events on the component, Magewire 3 pushes every dispatched event
 * into a data store and leaves that queue empty.
 */
class DispatchedEvents
{
    private const MAGEWIRE_THREE_STORE = 'Magewirephp\Magewire\store';

    /** @return array<int, string> */
    public static function namesOf(Component $component): array
    {
        if (function_exists(self::MAGEWIRE_THREE_STORE)) {
            return self::namesFromDataStore($component);
        }

        return self::namesFromBrowserEventQueue($component);
    }

    /** @return array<int, string> */
    private static function namesFromDataStore(Component $component): array
    {
        $store = self::MAGEWIRE_THREE_STORE;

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

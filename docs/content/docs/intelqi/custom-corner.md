<script setup>
import CornerDemo from '@/components/intelqi/CornerDemo.vue'
</script>

# Custom corner

Each person's own look, on their own device: nothing goes to the server, every
change shows at once, and one button brings the standard look back. Try it:
this page follows.

<CornerDemo />

| Choice | Standard | Options |
| --- | --- | --- |
| Finish | Tiles | White, Soft, Tiles |
| Sidebar | Floating | Floating, Docked |
| Sidebar rows | In the middle | In the middle, From the top |
| Headings | Bold | Bold, Light |
| Grey depth | 70% | 25% to 200% |
| Grey warmth | Neutral | Cool to warm |
| Magnetic buttons | Off | On, Off |
| Reduce motion | Off | On, Off |
| Moving icons | On | On, Off |

## Shared with the desk

The choices are kept in the browser under the site's key, the same key the
desk uses with IntelQI Theme, so a choice made in an app shows in the desk and
the other way round, in every open tab. A site sets the standard look everyone
starts from in IntelQI Theme Settings, and can turn the corner off.

## In code

```ts
import { finish, greyIntensity, setGreyIntensity, resetCustomCorner } from 'intelqi-ui'

finish.set('soft')
setGreyIntensity(100)
resetCustomCorner()
```

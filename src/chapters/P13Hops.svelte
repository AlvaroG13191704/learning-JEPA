<script lang="ts">
  import Chapter from '../lib/Chapter.svelte';
  import HopsDemo from '../demos/HopsDemo.svelte';
</script>

<Chapter id="p13" year="7 dic 2026" meta={['Oved, Wolf (Tel Aviv University)', 'fase 5']} title="Saltos cortos, planes largos">
  {#snippet oneliner()}Los modelos JEPA planifican bien a 25 pasos y mal a 75. La solución no es un modelo mejor: es <b>dividir el viaje en saltos cortos</b> sobre un mapa de datos ya vistos.{/snippet}
  {#snippet story()}
    <p>Casi todos los benchmarks de modelos del mundo JEPA ponen la meta a 25 pasos. Los autores alejaron la meta. Con Hamiltonian JEPA (HamJEPA) en PushT, el éxito cae de 92 % a 31 % a 50 pasos, y a 17 % a 75 pasos.</p>
    <p>Encontraron dos fallos opuestos. Con un horizonte corto, el planificador avanza poco hacia una meta lejana. Pasa incluso si el "modelo" es el simulador real. Con un horizonte largo, los errores de predicción crecen rápido: se duplican cada 4 o 5 bloques pasado el horizonte de entrenamiento. El planificador los <b>explota</b>. Con 10 bloques de horizonte, entre el 33 y el 42 % de los planes parecen mejores que los del experto, pero fallan en el simulador.</p>
    <p>La solución usa los datos con los que se entrenó el modelo. Cada 5 pasos de cada episodio grabado es un nodo. Los nodos se unen con su siguiente nodo y con sus vecinos cercanos en el espacio latente. Un camino corto en ese grafo dice por dónde ir. El modelo del mundo solo planifica el próximo salto, de 5 bloques. No hace falta entrenar nada.</p>
  {/snippet}
  {#snippet demo()}<HopsDemo />{/snippet}
  {#snippet keys()}
    <li><span>Costos del grafo: 1 por transición grabada y 2 por salto a un vecino. Ese 2 evita dos trampas: distancias latentes que hacen parecer cerca metas lejanas, y rutas que saltan de episodio en episodio.</span></li>
    <li><span>Resultados con HamJEPA en PushT: 29,2 → 70,0 % a 50 pasos y 15,3 → 63,0 % a 75 pasos. A 25 pasos queda igual (90,8 frente a 90,5).</span></li>
    <li><span>Funciona igual con otros dos modelos (LeWM y Sub-JEPA) y en TwoRoom, con los mismos ajustes. Por ejemplo, LeWM a 75 pasos en PushT: 18,3 → 73,7 %.</span></li>
    <li><span>Lo que no funcionó: planificar más lejos, buscar con más presupuesto o promediar varios modelos entrenados.</span></li>
    <li><span>Es una versión práctica de la idea de H-JEPA de LeCun (capítulo 1): un nivel decide el rumbo grueso y otro resuelve el detalle cercano. Aquí el nivel alto no es una red, es un grafo.</span></li>
  {/snippet}
  {#snippet math()}
    <div class="eq">camino = Dijkstra(nodo(z<sub>t</sub>), nodo(z<sub>meta</sub>)) · objetivo de CEM = camino[5] si d &gt; h + m</div>
    <p>Cada nodo une 8 vecinos latentes, si están a menos de 2·d<sub>1</sub>, donde d<sub>1</sub> es la distancia mediana entre bloques consecutivos. Con h = 5 y m = 2: si la meta está a más de 7 bloques, CEM apunta al quinto nodo del camino. Se replanifica en cada paso con una observación nueva.</p>
  {/snippet}
  {#snippet deep()}
    <p>Ojo con las cifras: el resumen del paper da 92 → 31 → 17 % para la planificación directa, y las tablas dan 90,8 → 29,2 → 15,3 %. Son conjuntos distintos de semillas y episodios. Este capítulo usa las tablas cuando compara con y sin saltos.</p>
    <p>Límites que el paper reconoce: necesita datos offline que cubran el camino (con la mitad o un cuarto de los episodios pierde entre 6 y 17 puntos). Usa más llamadas a CEM (hasta 1,67 veces, un 29 % más de tiempo en una A100). Solo prueba cuatro tareas simuladas, sin tareas de varias etapas ni robot real.</p>
    <p>Para tu fase 5 es directo de probar. Si ya guardaste las trayectorias de tu gridworld, construye el grafo con sus representaciones y compara éxito a 2×, 3× y 4× el horizonte de entrenamiento.</p>
    <p class="src">Paper: <a href="https://arxiv.org/abs/2612.11606">Short Hops, Long Plans: Training-Free Long-Horizon Planning with JEPA World Models (arXiv 2612.11606)</a> · código: <a href="https://github.com/TalOved1/Short_Hops_WM">TalOved1/Short_Hops_WM</a></p>
  {/snippet}
</Chapter>

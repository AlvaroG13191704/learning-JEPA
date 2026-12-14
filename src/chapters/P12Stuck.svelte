<script lang="ts">
  import Chapter from '../lib/Chapter.svelte';
  import StallDemo from '../demos/StallDemo.svelte';
</script>

<Chapter id="p12" year="20 nov 2026" meta={['Lee, Lee, Choi (Seoul National University)', 'fase 5']} title="Atascados: por qué fallan los planificadores JEPA">
  {#snippet oneliner()}Casi todos los fallos al empujar objetos son el mismo: el robot se queda quieto <b>y el modelo cree que avanza</b>.{/snippet}
  {#snippet story()}
    <p>Un modelo del mundo JEPA planifica así: imagina varias secuencias de acciones, elige la que acerca más a la meta, ejecuta un trozo y vuelve a planificar. Es el bucle de V-JEPA 2-AC (capítulo 6). Cuando falla, la explicación habitual es "el modelo se equivoca porque la escena cambió". Por eso existen métodos que <b>reentrenan el modelo durante el episodio</b>, como AdaJEPA.</p>
    <p>Los autores miraron los fallos uno por uno. Usaron tareas de empujar una pieza (PushT y PushObj), con y sin cambios visuales. En al menos el 96 % de los fallos pasa lo mismo: la pieza no se mueve. El agente va y vuelve, y termina casi donde empezó.</p>
    <p>¿Por qué no sale de ahí? El planificador usa descenso de gradiente y <b>arranca desde el plan anterior</b>. Si el estado casi no cambió, el plan nuevo sale casi igual (cambia un 7–8 %). Es un punto fijo. Y el modelo lo empeora: en el 98 % de esos atascos cree que quedarse es buena idea.</p>
  {/snippet}
  {#snippet demo()}<StallDemo />{/snippet}
  {#snippet keys()}
    <li><span>El problema no es solo el modelo. Es el bucle de planificación. Un planificador sin cambiar pesos puede salir del atasco.</span></li>
    <li><span>Unstick tiene dos partes. Antes de usar el robot, un ajuste fino corto con episodios del propio planificador. Durante el uso, un "rompe-bucles" con los pesos congelados.</span></li>
    <li><span>Rompe-bucles 1, memoria: guarda cada error de un paso (lo real menos lo predicho) y lo suma a predicciones parecidas. Rompe-bucles 2, reinicio: cada replanificación empieza de un plan al azar.</span></li>
    <li><span>En la pieza T: base 53,3 %, memoria 78,7 %, reinicio 76,0 %, AdaJEPA 84,7 %. En cuatro escenarios recuperan el 80–82 % de la mejora de AdaJEPA sin tocar los pesos en el uso.</span></li>
    <li><span>Con CEM el agente sí se mueve, pero la pieza tampoco avanza en el 90–99 % de los fallos.</span></li>
  {/snippet}
  {#snippet math()}
    <div class="eq">r<sub>t</sub> = z<sub>t+1</sub> − f(z<sub>t</sub>, a<sub>t</sub>)</div>
    <p>r<sub>t</sub> es el residuo: lo que pasó menos lo que el modelo f predijo. Al planificar, cada predicción nueva suma los residuos guardados, pesados por lo parecidos que son el estado y la acción (un kernel gaussiano). Es la misma idea de "reutilizar el residuo" del capítulo 10, aplicada a corregir el modelo en vez de a responder "¿y si...?".</p>
  {/snippet}
  {#snippet deep()}
    <p>Detalles del montaje: modelos JEPA públicos de AdaJEPA, con encoder ResNet y pérdida de "temporal straightening". También prueban DINO-WM. El horizonte es de 5 trozos de 5 acciones, con 30 replanificaciones en PushT. Un episodio cuenta como atascado si la pieza se mueve menos de 5 píxeles y 5 grados entre los pasos 20 y 30.</p>
    <p>Límites que el paper reconoce: una sola familia de JEPA, tres benchmarks, sobre todo descenso de gradiente. La memoria crece en cada paso, así que episodios largos necesitarían una memoria acotada. No prueban modelos que reconstruyen píxeles.</p>
    <p>Para tu fase 5: cuando tu planificador falle, no asumas que el modelo es malo. Registra cuánto se movió el objeto y cuánto cambió el plan entre pasos. Si ambos son casi cero, estás en un punto fijo.</p>
    <p class="src">Paper: <a href="https://arxiv.org/abs/2611.25415">Stuck in Place: Stall Diagnosis and Remedies for JEPA Planners (arXiv 2611.25415)</a> · código: <a href="https://github.com/jhlee0619/unstick">jhlee0619/unstick</a></p>
  {/snippet}
</Chapter>

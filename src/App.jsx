import { useState } from 'react';
import './App.css';


function App(){
  const [pokemons, setPokemons] = useState([]); //lista completa de pokemons
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPokemons = async () => {
    setLoading (true);
    setError(null);
    setPokemons([]); //mata os pokemons anteriores

    try{
      const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=20');
      if (!response.ok){
        throw new Error(`Erro HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      //array com nome, url e etc

        //busca detalhes
        const promises = data.results.map(async (pokemon) => {
          const res = await fetch(pokemon.url);
          return await res.json();
        });

        //Espera todas as requisições terminarem
        const pokemonsAll = await Promise.all(promises);

        setPokemons(pokemonsAll);
        
      } catch (err){
        setError(err.message || 'Erro ao buscar pokemons');
        console.error('Erro:', err);
      }finally {
        setLoading(false);
      }
    };
  return (
    <div className="app">
      <header className="header">
        <h1>PokéDex</h1>
        <p>PokeApi</p>
      </header>

      <section className="explicacao">
        <h2>Modelo Cliente-Servidor</h2>
        <p>
          O cliente faz a requisição para o servido e processa a solicitação, exibindo os dados para o usuário.
        </p>
      </section>

      <div className="actions">
        <button 
          onClick={fetchPokemons} 
          disabled={loading}
          className="btn-fetch"
        >
          {loading ? 'Carregando Pokémons...' : 'Buscar 20 Pokémons'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
          <button onClick={fetchPokemons} className="btn-retry">Tentar novamente</button>
        </div>
      )}

      {loading && !error && (
        <div className="loading">
          <p>Buscando Pokémons na API... Pode demorar um pouco.</p>
        </div>
      )}

      {!loading && !error && pokemons.length === 0 && (
        <div className="initial-message">
          <p>Clique no botão para carregar os primeiros Pokémons.</p>
        </div>
      )}

      {pokemons.length > 0 && (
        <div className="pokemons-grid">
          {pokemons.map((pokemon) => {
            const tipoPrincipal = pokemon.types[0].type.name;
            
            return (
              <div key={pokemon.id} className="pokemon-card">
                <img 
                  src={pokemon.sprites.front_default} 
                  alt={pokemon.name}
                  className="pokemon-image"
                />
                <h3>{pokemon.name.toUpperCase()}</h3>
                <p><strong>ID:</strong> #{pokemon.id.toString().padStart(3, '0')}</p>
                <p><strong>Altura:</strong> {pokemon.height / 10} m</p>
                <p><strong>Peso:</strong> {pokemon.weight / 10} kg</p>
                <p>
                  <strong>Tipo:</strong> 
                  <span className={`tipo ${tipoPrincipal}`}>{tipoPrincipal}</span>
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default App;
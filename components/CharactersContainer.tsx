import { FunctionalComponent } from "preact/src/index.d.ts";
import CharacterCard from "./CharacterCard.tsx";

type Character = {
  name: string;
  image: string;
  id: string;
};

type Props = {
  characters: Character[];
  currentPage?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
  searchName?: string;
  searchStatus?: string;
};

const CharactersContainer: FunctionalComponent<Props> = (props) => {
  // Establezco valores inciales a las props
  const { 
    characters, 
    currentPage = 1, 
    hasNextPage = false, 
    hasPrevPage = false,
    searchName = '',
    searchStatus = ''
  } = props;

  // Construir URLs de paginación
  const buildPaginationUrl = (page: number) => {
    const params = new URLSearchParams();
    params.set('page', page.toString());
    
    if (searchName) params.set('name', searchName);
    if (searchStatus) params.set('status', searchStatus);

    return `?${params.toString()}`;
  };

  const prevUrl = buildPaginationUrl(currentPage - 1);
  const nextUrl = buildPaginationUrl(currentPage + 1);

  return (
    <div class="page-container">
      {/* Formulario de búsqueda */}
      <div class="search-container">
        <form method="get" class="search-form">
          <div class="form-group">
            <input type="text" name="name" placeholder="Buscar por nombre..." class="search-input" value={searchName} />
            <input type="text" name="status" placeholder="Estado (alive, dead, unknown)" class="search-input" value={searchStatus} />
            <input type="hidden" name="page" value="1" />
            <button type="submit" class="search-button">🔍 Buscar</button>
          </div>
        </form>
      </div>

      {/* Información de paginación */}
      {characters.length > 0 && (
        <div class="pagination-info">
          <span>Página {currentPage}</span>
          <span>{characters.length} personajes mostrados</span>
        </div>
      )}

      {/* Contenedor de personajes */}
      {characters.length > 0 ? (
        <div class="charactersContainer">
          {characters.map((ch) => (
            <a href={`/character/${ch.id}`} key={ch.id} class="character-link">
              <CharacterCard character={ch} />
            </a>
          ))}
        </div>
      ) : (
        <div class="no-results">
          <h2>No se encontraron personajes</h2>
          <p>Intenta con otros criterios de búsqueda</p>
          <a href="/" class="reset-link">← Volver al inicio</a>
        </div>
      )}

      {/* Controles de paginación */}
      {characters.length > 0 && (hasPrevPage || hasNextPage) && (
        <div class="pagination-controls">
          {hasPrevPage ? (<a href={prevUrl} class="pagination-btn">← Anterior</a>) : (
            <span class="pagination-btn disabled">← Anterior</span>
          )}

          <span class="page-indicator">Página {currentPage}</span>
          
          {hasNextPage ? (<a href={nextUrl} class="pagination-btn">Siguiente →</a>) : (
            <span class="pagination-btn disabled">Siguiente →</span>
          )}
        </div>
      )}
    </div>
  );
};

export default CharactersContainer;
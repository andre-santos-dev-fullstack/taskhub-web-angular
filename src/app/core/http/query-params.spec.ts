import { API_ENDPOINTS } from '../config/api-endpoints';
import { ProjectListQuery } from '../models';
import { toQueryParams } from './query-params';

describe('toQueryParams', () => {
  it('codifica o "+" da busca: o Spring leria "+" cru como espaço', () => {
    const query: ProjectListQuery = { search: 'C++ & a/b', page: 2 };
    const params = toQueryParams(query);

    expect(params.toString()).toBe('search=C%2B%2B%20%26%20a%2Fb&page=2');
  });

  it('mantém a vírgula da ordenação legível e ignora valores vazios', () => {
    const query: ProjectListQuery = {
      search: '   ',
      size: 10,
      sort: { field: 'createdAt', direction: 'desc' },
    };
    const params = toQueryParams(query);

    expect(params.toString()).toBe('size=10&sort=createdAt,desc');
  });
});

describe('API_ENDPOINTS', () => {
  it('codifica os ids: um id vindo da URL não consegue mudar o caminho da chamada', () => {
    expect(API_ENDPOINTS.projects.item('../../outro-servico')).toBe(
      '/api/v1/projects/..%2F..%2Foutro-servico',
    );
    expect(API_ENDPOINTS.tasks.status('p1', 't/1')).toBe('/api/v1/projects/p1/tasks/t%2F1/status');
  });
});
